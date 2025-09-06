import readline from "node:readline/promises";
import { tool } from "@langchain/core/tools";
import { ChatGroq } from "@langchain/groq";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { TavilySearch } from "@langchain/tavily";
import { z } from "zod";
import { MemorySaver } from "@langchain/langgraph";


async function main() {
    
    const model = new ChatGroq({
        model: "openai/gpt-oss-120b",
        temperature: 0,
    });

    const search = new TavilySearch({
        maxResults: 3,
        topic: "general",
    });

    const calenderEvent  = tool(
        async ({ query }:any) => {
            return JSON.stringify([
                {
                    title: "Meeting with nikhil",
                    date: "7th sep 2025",
                    time: "2 PM",
                    location: "Dhanbad"
                }
            ]);
        },
        {
            name: "get-calender-event",
            description: "Call to get calender events",
            schema: z.object({
                query: z.string().describe("The query to use in calender event search.."),
            }),
        }
    );

    const memory = new MemorySaver();

    const agent = createReactAgent({
        llm: model,
        tools: [search, calenderEvent],
        checkpointer:memory
    });


    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });


    while (true) {
        const userQuery = await rl.question("You : ");

        if (userQuery === "/exit") break;

        const result = await agent.invoke({
            messages: [
                {
                    role: "system",
                    content: `
                Please provide answer in json format:
                Current date and time: ${new Date().toUTCString()}
                `
                },
                {
                    role: "user",
                    content: userQuery,
                },

            ],
        }, { configurable: { thread_id:"1"}});

        console.log(result.messages[result.messages.length - 1]?.content);
    }


    rl.close();
};


main()















