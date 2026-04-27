import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({})

 async function generateContent(message) {

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-lite",
    contents:message
  });
//   console.log(response.text);
  return response.text;
}

export {generateContent};

