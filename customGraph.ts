/**
 * Cut the vegetables
 */

import { END, MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import {writeFileSync} from "node:fs"

function cutTheVegetables(state: any) {
    console.log("cut the vegetables....");
    
    return state;
};

/**
 * Boil the Rice
 */

function boilTheRice(state:any) {
    console.log("Boil the rice..");
    
    return state
};

/**
 * Add salt
 */


function addSalt(state: any) {
    console.log("add salt..");

    return state;
};

/**
 * Taste the biryani
 */

function tasteTheBiryani(state: any) {
    console.log("taste the biryani..");
    
    return state;
};


/**
 * Where to go
 */

function whereToGo() {
    if (true) {
        return "__end__"
    } else {
        return "addSalt"
    }
}

const graph = new StateGraph(MessagesAnnotation).addNode("cutTheVegetables", cutTheVegetables)
    .addNode("boilTheRice", boilTheRice)
    .addNode("addSalt", addSalt)
    .addNode("tasteTheBiryani", tasteTheBiryani)
    .addEdge("__start__", "cutTheVegetables")
    .addEdge("cutTheVegetables", "boilTheRice")
    .addEdge("boilTheRice", "addSalt")
    .addEdge("addSalt", "tasteTheBiryani")
    .addConditionalEdges("tasteTheBiryani", whereToGo, {
        "__end__": END,
        "addSalt": "addSalt"
    })

const biryaniProcess = graph.compile();


async function main() {


    const drewableGraphGraphState = await biryaniProcess.getGraph();

    const graphStateImage = await drewableGraphGraphState.drawMermaidPng();

    const graphStateArrayBuffer = await graphStateImage.arrayBuffer();

    const filePath = "./graphState.png";

    writeFileSync(filePath, new Uint8Array(graphStateArrayBuffer));

    const finalState = await biryaniProcess.invoke({
        messages: []
    });

    console.log("Final",finalState);
}

main()