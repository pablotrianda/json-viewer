export type JsonPrimitive = string | number | boolean | null

export type JsonObject = { [key: string]: JsonValue }

export type JsonValue = JsonPrimitive | JsonValue[] | JsonObject

export type JsonPath = readonly (string | number)[]

export type JsonType = 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null'
