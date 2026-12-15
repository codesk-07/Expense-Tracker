
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

async function suggestCategory(description) {
    const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: `Categorize this expense into exactly one category:
        Food, Travel, Shopping, Bills, Entertainment, Healthcare, Education, Other.

        Expense description: "${description}"

        Return only the category name.`
    });

    return response.text.trim();
}

module.exports = { suggestCategory };
