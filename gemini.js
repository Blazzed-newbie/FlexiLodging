"use strict";

// Lets Flexi AI run on a Google AI Studio key. Flexi AI is written for OpenAI's Responses API, which Google does not
// offer, so this turns each request into Google's OpenAI-style chat completions and the answer back again.
// Docs: https://ai.google.dev/gemini-api/docs/openai

const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const TIMEOUT_MS = 20000;

// "Text or null" filters become optional plain ones, and the exact limits stay with Flexi AI's own checks.
function simpleSchema(schema) {
    const type = (schema.anyOf || [schema]).find(option => option.type !== "null");
    const simple = { type: type.type };
    if (schema.description) simple.description = schema.description;
    if (type.enum) simple.enum = type.enum;
    if (type.items) simple.items = { type: type.items.type };
    return simple;
}

function toTool(tool) {
    const properties = Object.fromEntries(Object.entries(tool.parameters.properties).map(([name, schema]) => [name, simpleSchema(schema)]));
    return { type: "function", function: { name: tool.name, description: tool.description, parameters: { type: "object", properties } } };
}

function toMessages(instructions, input, originalCalls) {
    const messages = [{ role: "system", content: instructions }];
    for (const item of input) {
        const last = messages[messages.length - 1];
        if (item.type === "function_call") {
            // Google refuses a call that comes back without the signature it was sent with, so send back the original.
            const call = originalCalls.get(item.call_id);
            if (last.tool_calls) last.tool_calls.push(call);
            else messages.push({ role: "assistant", tool_calls: [call] });
        } else if (item.type === "function_call_output") {
            messages.push({ role: "tool", tool_call_id: item.call_id, content: item.output });
        } else if (item.role === "user" || messages.length > 1) {
            messages.push({ role: item.role, content: item.content });
        }
    }
    return messages;
}

async function readError(response) {
    let body = null;
    try { body = await response.json(); } catch { /* Not every failure has a JSON body. */ }
    const details = (Array.isArray(body) ? body[0] : body)?.error || {};
    return Object.assign(new Error(String(details.message || "Gemini request failed")), {
        name: "GeminiError", status: response.status, code: String(details.status || "")
    });
}

function createGeminiClient({ apiKey, fetch: request = fetch }) {
    const originalCalls = new Map();
    return {
        responses: {
            async create({ model, instructions, input, tools, tool_choice }) {
                const response = await request(GEMINI_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
                    body: JSON.stringify({
                        model, messages: toMessages(instructions, input, originalCalls), tools: tools.map(toTool), tool_choice, reasoning_effort: "low"
                    }),
                    signal: AbortSignal.timeout(TIMEOUT_MS)
                });
                if (!response.ok) throw await readError(response);
                const choice = (await response.json()).choices?.[0];
                if (!choice?.message) return { status: "failed", output: [] };
                const output = (choice.message.tool_calls || []).map(call => {
                    originalCalls.set(call.id, call);
                    return { type: "function_call", call_id: call.id, name: call.function.name, arguments: call.function.arguments };
                });
                return {
                    status: choice.finish_reason === "length" ? "incomplete" : "completed",
                    output,
                    output_text: output.length ? "" : String(choice.message.content || "")
                };
            }
        }
    };
}

module.exports = { createGeminiClient, DEFAULT_GEMINI_MODEL };
