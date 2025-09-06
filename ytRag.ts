import { YoutubeLoader } from "@langchain/community/document_loaders/web/youtube";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import readline from "readline";

// ========== Setup ==========
const embeddings = new OpenAIEmbeddings({
    apiKey: process.env.OPEN_API_KEY,
    model: "text-embedding-3-small",
});

export const vectorStore = await QdrantVectorStore.fromExistingCollection(
    embeddings,
    {
        apiKey: process.env.QDRANT_API_KEY,
        url: process.env.QDRANT_URL,
        collectionName: process.env.COLLECTION_NAME,
    }
);

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});
function askQuestion(query: string): Promise<string> {
    return new Promise(resolve => rl.question(query, resolve));
}

// ========== Generate Embeddings ==========
export async function processVideo(ytLink: string) {
    const loader = YoutubeLoader.createFromUrl(ytLink, {
        language: "en",
        addVideoInfo: true,
    });

    const doc = await loader.load();

    if (!doc || doc.length === 0) {
        console.log("⚠️ No transcript found for this video.");
        return;
    }

    const textSplitter = new RecursiveCharacterTextSplitter({
        chunkSize: 500,
        chunkOverlap: 100,
    });

    const texts = await textSplitter.splitText(doc[0]?.pageContent!);

    const documents = texts.map(chunk => ({
        pageContent: chunk,
        metadata: doc[0]?.metadata!,
    }));

    await vectorStore.addDocuments(documents);
    console.log("✅ Embeddings generated and stored in Qdrant.");
}

// ========== Chat Function ==========
import { ChatOpenAI } from "@langchain/openai";

async function startChat() {
    const model = new ChatOpenAI({
        apiKey: process.env.OPEN_API_KEY,
        model: "gpt-4o-mini",
    });

    while (true) {
        const question = await askQuestion("\n❓ Ask about the video (or type 'exit'): ");
        if (question.toLowerCase() === "exit") {
            rl.close();
            break;
        }

        const results = await vectorStore.similaritySearch(question, 4);

        const context = results.map(r => r.pageContent).join("\n");
        const prompt = `Answer the question based on the video transcript below:\n\n${context}\n\nQuestion: ${question}`;

        const response = await model.invoke(prompt);

        console.log("\n💡 Answer:", response.content);
    }
}

// ========== Run Flow ==========
(async () => {
    const ytLink = await askQuestion("🎥 Enter YouTube video URL: ");
    await processVideo(ytLink);
    await startChat();
})();
