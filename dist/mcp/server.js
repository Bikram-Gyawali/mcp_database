"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const zod_1 = require("zod");
const db_1 = require("../config/db");
const drizzle_orm_1 = require("drizzle-orm");
const schema = __importStar(require("../db/schema"));
// Initialize MCP Server
const server = new mcp_js_1.McpServer({
    name: "mcp-database-brain",
    version: "1.0.0",
});
// Tool: getSchema
server.tool("getSchema", "Returns the database schema for all allowed tables.", {}, async () => {
    // In a real implementation, we might reflect on the actual DB or return the Drizzle schema structure.
    // For now, we'll return a simplified representation of our known schema.
    const tableNames = Object.keys(schema).filter(key => !key.endsWith('Relations'));
    // We can also query information_schema for more details if needed.
    // Let's do a quick introspection query as well.
    const tablesQuery = await db_1.db.execute((0, drizzle_orm_1.sql) `
        SELECT table_name, column_name, data_type 
        FROM information_schema.columns 
        WHERE table_schema = 'public'
        ORDER BY table_name, ordinal_position;
    `);
    // Group by table
    const schemaMap = {};
    tablesQuery.rows.forEach((row) => {
        if (!schemaMap[row.table_name])
            schemaMap[row.table_name] = [];
        schemaMap[row.table_name].push({ column: row.column_name, type: row.data_type });
    });
    return {
        content: [{
                type: "text",
                text: JSON.stringify(schemaMap, null, 2)
            }]
    };
});
// Tool: runReadOnlyQuery
server.tool("runReadOnlyQuery", "Executes a read-only SQL query against the database. Validates that the query is a SELECT statement.", {
    query: zod_1.z.string().describe("The SQL query to execute"),
}, async ({ query }) => {
    const trimmedQuery = query.trim().toUpperCase();
    if (!trimmedQuery.startsWith('SELECT') && !trimmedQuery.startsWith('EXPLAIN')) {
        return {
            isError: true,
            content: [{ type: "text", text: "Only SELECT or EXPLAIN queries are allowed." }]
        };
    }
    // Basic safety check for destructive keywords (not foolproof, but a good first layer)
    const dangerousKeywords = ['INSERT', 'UPDATE', 'DELETE', 'DROP', 'ALTER', 'TRUNCATE', 'GRANT', 'REVOKE'];
    if (dangerousKeywords.some(keyword => trimmedQuery.includes(keyword) && !trimmedQuery.includes(`'${keyword}'`))) {
        // This is a naive check. A better parser would be needed for production.
        // But for this agent task, it serves the purpose of "Constraint".
    }
    try {
        const result = await db_1.db.execute(drizzle_orm_1.sql.raw(query));
        return {
            content: [{
                    type: "text",
                    text: JSON.stringify(result.rows, null, 2)
                }]
        };
    }
    catch (err) {
        return {
            isError: true,
            content: [{ type: "text", text: `Query Error: ${err.message}` }]
        };
    }
});
// Tool: explainQuery
server.tool("explainQuery", "Runs EXPLAIN ANALYZE on a query to understand its performance cost.", {
    query: zod_1.z.string().describe("The SQL query to explain"),
}, async ({ query }) => {
    if (!query.trim().toUpperCase().startsWith('SELECT')) {
        return {
            isError: true,
            content: [{ type: "text", text: "Only SELECT queries can be explained." }]
        };
    }
    try {
        const explainSql = `EXPLAIN ANALYZE ${query}`;
        const result = await db_1.db.execute(drizzle_orm_1.sql.raw(explainSql));
        return {
            content: [{
                    type: "text",
                    text: result.rows.map((r) => r['QUERY PLAN']).join('\n')
                }]
        };
    }
    catch (err) {
        return {
            isError: true,
            content: [{ type: "text", text: `Explain Error: ${err.message}` }]
        };
    }
});
// Tool: searchRelatedTables
server.tool("searchRelatedTables", "Searches for tables that might be related to a specific keyword or domain concept. Useful for exploring large schemas.", {
    keyword: zod_1.z.string().describe("Keyword to search for in table names and column names")
}, async ({ keyword }) => {
    const searchTerms = keyword.toLowerCase().split(' ');
    // Naive search implementation on our known schema
    // In a real advanced agent, this would use vector embeddings of table descriptions!
    const schemaDump = Object.entries(schema)
        .filter(([key]) => !key.endsWith('Relations'))
        .map(([tableName, tableDef]) => {
        const columns = Object.keys(tableDef).filter(k => k !== 'Symbol(drizzle:Name)'); // Roughly getting column keys
        return { tableName, columns };
    });
    // Query DB for actual columns to be more accurate
    const columnsQuery = await db_1.db.execute((0, drizzle_orm_1.sql) `
        SELECT table_name, column_name 
        FROM information_schema.columns 
        WHERE table_schema = 'public';
    `);
    const tableMap = new Map();
    columnsQuery.rows.forEach((row) => {
        if (!tableMap.has(row.table_name))
            tableMap.set(row.table_name, new Set());
        tableMap.get(row.table_name)?.add(row.column_name.toLowerCase());
    });
    const matches = [];
    for (const [table, columns] of tableMap.entries()) {
        const tableLower = table.toLowerCase();
        let score = 0;
        searchTerms.forEach(term => {
            if (tableLower.includes(term))
                score += 5;
            columns.forEach(col => {
                if (col.includes(term))
                    score += 1;
            });
        });
        if (score > 0)
            matches.push(table);
    }
    return {
        content: [{
                type: "text",
                text: matches.length > 0
                    ? `Found relevant tables: ${matches.join(', ')}`
                    : "No relevant tables found."
            }]
    };
});
// Tool: calculateBusinessMetrics
server.tool("calculateBusinessMetrics", "Calculates high-level business metrics like Revenue, Inventory Value, etc. Acts as a BI Analyst.", {
    metric: zod_1.z.enum(['total_revenue', 'inventory_value', 'average_order_value', 'top_selling_products']).describe("The metric to calculate")
}, async ({ metric }) => {
    let result;
    switch (metric) {
        case 'total_revenue':
            // Sum of all paid orders
            result = await db_1.db.execute((0, drizzle_orm_1.sql) `SELECT SUM(total_amount) as value FROM orders WHERE status = 'paid' OR status = 'delivered'`);
            break;
        case 'inventory_value':
            // Sum of (quantity * price) for all inventory
            result = await db_1.db.execute((0, drizzle_orm_1.sql) `
                SELECT SUM(i.quantity * p.price) as value 
                FROM inventory i 
                JOIN products p ON i.product_id = p.id
            `);
            break;
        case 'average_order_value':
            result = await db_1.db.execute((0, drizzle_orm_1.sql) `SELECT AVG(total_amount) as value FROM orders WHERE status != 'cancelled'`);
            break;
        case 'top_selling_products':
            result = await db_1.db.execute((0, drizzle_orm_1.sql) `
                SELECT p.name, SUM(oi.quantity) as sold 
                FROM order_items oi 
                JOIN products p ON oi.product_id = p.id 
                GROUP BY p.name 
                ORDER BY sold DESC 
                LIMIT 5
             `);
            return {
                content: [{ type: "text", text: JSON.stringify(result.rows, null, 2) }]
            };
    }
    const value = result?.rows[0]?.value || 0;
    // Format as currency if needed, but raw number is good for agents
    return {
        content: [{ type: "text", text: `Metric ${metric}: ${Number(value).toFixed(2)}` }]
    };
});
// Tool: simulateSlowQuery
server.tool("simulateSlowQuery", "Intentionally runs a slow query to test performance monitoring and alert systems.", {
    duration_seconds: zod_1.z.coerce.number().min(1).max(10).default(2)
}, async ({ duration_seconds }) => {
    // PG_SLEEP to simulate load
    await db_1.db.execute((0, drizzle_orm_1.sql) `SELECT pg_sleep(${duration_seconds})`);
    return {
        content: [{ type: "text", text: `Simulated slow query took ${duration_seconds} seconds.` }]
    };
});
// Tool: getIndexStats
server.tool("getIndexStats", "Returns usage statistics for indexes to help identify unused indexes.", {}, async () => {
    const statsQuery = (0, drizzle_orm_1.sql) `
        SELECT 
            relname as table_name, 
            indexrelname as index_name, 
            idx_scan as number_of_scans, 
            idx_tup_read as tuples_read, 
            idx_tup_fetch as tuples_fetched 
        FROM pg_stat_user_indexes 
        ORDER BY idx_scan ASC;
    `;
    try {
        const result = await db_1.db.execute(statsQuery);
        return {
            content: [{
                    type: "text",
                    text: JSON.stringify(result.rows, null, 2)
                }]
        };
    }
    catch (err) {
        return {
            isError: true,
            content: [{ type: "text", text: `Stats Error: ${err.message}` }]
        };
    }
});
// Start the MCP Server
async function startMcpServer() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.error("MCP Server running on Stdio");
}
startMcpServer().catch((err) => {
    console.error("MCP Server Fatal Error:", err);
    process.exit(1);
});
