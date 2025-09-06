import {
  GSContext,
  PlainObject,
  GSStatus,
} from '@godspeedsystems/core';
import { GoogleGenerativeAI } from '@google/generative-ai';

export default async function (ctx: GSContext, args: PlainObject) {
  const {
    inputs: {
      data: {
        body,    // request body in case of http and graphql apis, event data in case of message bus or socket
      },
    },
  } = ctx;

  const { name, question } = body;

  if (!question) {
    return new GSStatus(false, 400, 'Question is required');
  }

  try {
    // For text-only input, use the gemini-pro model
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = question;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const message = `Hello ${name}, here is the answer to your question: ${text}`;
    return new GSStatus(true, 200, undefined, message);
  } catch (error) {
    ctx.logger.error(error);
    return new GSStatus(false, 500, 'Failed to get answer from Gemini API');
  }
}
