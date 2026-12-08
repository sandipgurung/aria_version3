import { z } from "zod"

export const quizSchema = z.object({
  title: z.string().describe("A short, friendly title for this quiz set"),
  cards: z
    .array(
      z.object({
        question: z.string().describe("A clear quiz question"),
        options: z
          .array(z.string())
          .length(4)
          .describe("Exactly 4 answer options"),
        answerIndex: z
          .number()
          .int()
          .min(0)
          .max(3)
          .describe("Index (0-3) of the correct option"),
        explanation: z
          .string()
          .describe("A short, encouraging explanation of the correct answer"),
      }),
    )
    .describe("The list of quiz cards"),
})

export type Quiz = z.infer<typeof quizSchema>
