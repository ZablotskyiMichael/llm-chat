import "dotenv/config";
import OpenAI from "openai";
import * as readline from "readline";

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Історія повідомлень - зберігає весь діалог
const messages = [
    { role: "system", content: "Ти корисний помічник. Відповідай коротко та по суті." }
];

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function chat(userMessage) {
    // Додаємо повідомлення користувача в історію
    messages.push({ role: "user", content: userMessage });

    const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: messages  // Передаємо ВСЮ історію
    });

    const assistantMessage = response.choices[0].message.content;

    // Додаємо відповідь асистента в історію
    messages.push({ role: "assistant", content: assistantMessage });

    return assistantMessage;
}

function askQuestion() {
    rl.question("\nВи: ", async (input) => {
        const userInput = input.trim();

        if (userInput.toLowerCase() === "stop") {
            console.log("\nДо побачення!");
            rl.close();
            return;
        }

        if (!userInput) {
            askQuestion();
            return;
        }

        try {
            const response = await chat(userInput);
            console.log(`\nАсистент: ${response}`);
        } catch (error) {
            console.error("\nПомилка:", error.message);
        }

        askQuestion();
    });
}

console.log("=== Чат з LLM ===");
console.log("Напишіть 'stop' щоб вийти\n");

askQuestion();
