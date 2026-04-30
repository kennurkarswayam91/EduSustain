import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface VisualLearningResponse {
  explanation: string;
  animationFlow: {
    scene: string;
    description: string;
  }[];
  diagram: {
    title: string;
    steps: string[];
    labels?: { x: number; y: number; text: string }[];
  } | null;
  youtubeQuery: string;
  importantPoints: string[];
  quiz: {
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }[];
  realLifeExample: string;
  memoryTrick?: string;
  subjectContext: "science" | "math" | "history" | "geography" | "general";
}

export async function chatWithAI(message: string, language: string = "English"): Promise<VisualLearningResponse | string> {
  try {
    const prompt = `Student asks in ${language} (or regarding): "${message}"
    
    Respond as a high-end Visual AI Tutor (like BYJU'S/Khan Academy). 
    Your goal is to TEACH visually. 
    
    CRITICAL: YOU MUST RESPOND ENTIRELY IN ${language.toUpperCase()}. All fields like "explanation", "title", "description", "importantPoints", and "quiz" questions MUST BE IN ${language.toUpperCase()}.
    
    Return a STRICT JSON response with the following structure:
    {
      "explanation": "Simple, student-friendly text explanation IN ${language.toUpperCase()}",
      "animationFlow": [
        {"scene": "Detailed visual description of scene 1 IN ${language.toUpperCase()}", "description": "What happens in scene 1 IN ${language.toUpperCase()}"}
      ],
      "diagram": {
        "title": "Diagram Title IN ${language.toUpperCase()}",
        "steps": ["Step 1", "Step 2", "Step 3"],
        "labels": [{"x": 50, "y": 50, "text": "Part A"}]
      },
      "youtubeQuery": "Search phrase in English for best videos",
      "importantPoints": ["Point 1", "Point 2"],
      "quiz": [
        {
          "question": "Question IN ${language.toUpperCase()}...",
          "options": ["A", "B", "C", "D"],
          "correctAnswer": "A",
          "explanation": "Explanation IN ${language.toUpperCase()}..."
        }
      ],
      "realLifeExample": "Example IN ${language.toUpperCase()}",
      "memoryTrick": "Trick IN ${language.toUpperCase()}",
      "subjectContext": "science|math|history|geography|general"
    }

    Rules:
    - Keep explanation simple for Grade 6-12.
    - Animation flow should be a sequence of 4-6 specific visual actions.
    - Diagram steps should represent a process flow or structure.
    - Labels are x/y coordinates (0-100) for a conceptual diagram.
    - Subject context should be one of: science, math, history, geography, general.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        systemInstruction: "You are EduSustain Visual AI, an elite animated teacher. You explain things using vivid visual sequences, interactive quizzes, and real-world connections. You focus on clarity, engagement, and deep understanding.",
        responseMimeType: "application/json"
      }
    });

    const textResponse = response.text;
    if (!textResponse) throw new Error("Empty response from AI");
    
    return JSON.parse(textResponse);
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm sorry, I encountered an error processing your request. Please try again later.";
  }
}

export async function generateCartoonExplanation(topic: string) {
  try {
    const prompt = `Explain the following topic: "${topic}" using a simple cartoon-style storyboard or a very simple narrative that a child could understand. Use visual descriptions (e.g., "Imagine a small red ball represents an atom..."). Provide the explanation in a structured format with 3-4 scenes.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        systemInstruction: "You are a creative educator who specializes in simplifying complex science and tech topics using metaphors and visual storytelling (cartoon style).",
      }
    });

    return response.text || "Unable to generate cartoon explanation right now.";
  } catch (error) {
    console.error("Cartoon Explanation Error:", error);
    return "Unable to generate cartoon explanation right now. Please try again.";
  }
}

export async function translateContent(text: string, targetLanguage: string) {
  try {
    const prompt = `Translate the following educational content into ${targetLanguage}. Maintain the academic tone but keep it simple for students. \n\nContent: ${text}`;
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text || text;
  } catch (error) {
    console.error("Translation Error:", error);
    return text; // Return original text as fallback
  }
}

export async function generateChapterNotes(chapter: any, language: string = "English") {
  const prompt = `Generate a high-quality, comprehensive learning package for the chapter "${chapter.title}" (${chapter.subject}) for ${chapter.board} Grade ${chapter.grade}.
  
  CRITICAL: ALL CONTENT MUST BE IN ${language.toUpperCase()}.
  
  Format the output as a JSON object with:
  1. explanation: High-quality chapter notes with markdown formatting.
  2. summary: A detailed summary in markdown.
  3. importantQuestions: An array of key exam questions.
  4. quiz: A quiz object with a "questions" array. Each question must have "question", "options" (array of 4), "correctAnswer", and "explanation".
  5. visualDescription: A description for creating visual aids.
  
  Tone: Professional, academic, and encouraging educator. Always use regional context appropriate for ${language}.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview", // Use Pro for complex generation
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanation: { type: Type.STRING },
            summary: { type: Type.STRING },
            importantQuestions: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            quiz: {
              type: Type.OBJECT,
              properties: {
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      options: { 
                        type: Type.ARRAY, 
                        items: { type: Type.STRING }
                      },
                      correctAnswer: { type: Type.STRING },
                      explanation: { type: Type.STRING }
                    },
                    required: ["question", "options", "correctAnswer", "explanation"]
                  }
                }
              },
              required: ["questions"]
            },
            visualDescription: { type: Type.STRING }
          },
          required: ["explanation", "summary", "importantQuestions", "quiz"]
        }
      }
    });
    
    const data = JSON.parse(response.text || "{}");
    
    // Educational imagery mapping
    const educationalIds = [
      '1503676260728-1c00da094a0b', // books
      '1497633762265-9a177c809dd3', // library
      '1509228468518-180dd482195b', // math
      '1532012197041-9742384ea4ed', // lab
      '1532094349884-543bc11b234d', // science
      '1501503064090-f421161d76c1', // geography
      '1526778546141-52613da89668'  // globes
    ];

    const images: string[] = [];
    const count = 3;
    for(let i=0; i<count; i++) {
        const id = educationalIds[Math.floor(Math.random() * educationalIds.length)];
        images.push(`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`);
    }

    return {
      explanation: data.explanation || "",
      summary: data.summary || "",
      description: (data.summary || data.explanation || "").split('.')[0] + '.',
      importantQuestions: data.importantQuestions || [],
      quiz: data.quiz,
      images: images
    };
  } catch (error) {
    console.error("Error generating notes:", error);
    throw error;
  }
}

export interface ExamQuestion {
  id?: string;
  type: "MCQ" | "Assertion-Reasoning" | "Numerical" | "HOTS" | "Short-Answer" | "Long-Answer" | "Case-Study";
  difficulty: "Easy" | "Medium" | "Hard" | "Conceptual";
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  hint: string;
  misconceptionAnalysis: string;
}

export async function generateExamQuestions(
  board: string, 
  grade: string, 
  subject: string, 
  chapter: string,
  language: string = "English"
): Promise<ExamQuestion[]> {
  try {
    const prompt = `Generate 15 unique and high-quality exam preparation questions for:
    Board: ${board}
    Class: ${grade}
    Subject: ${subject}
    Chapter: ${chapter}
    Language: ${language}

    The questions MUST follow this distribution:
    - 4 MCQs (Easy/Medium)
    - 2 Assertion & Reasoning (Medium)
    - 3 Numericals (if applicable, else Conceptual - Medium/Hard)
    - 3 HOTS (Hard)
    - 3 Case-Study or Diagram-based questions (Medium/Hard)

    Every question MUST have:
    1. type: One of ["MCQ", "Assertion-Reasoning", "Numerical", "HOTS", "Short-Answer", "Long-Answer", "Case-Study"]
    2. difficulty: One of ["Easy", "Medium", "Hard", "Conceptual"]
    3. question: Clear and concise.
    4. options: Exactly 4 options for MCQs, Assertion-Reasoning. Leave empty for others if needed but ideally provide 4 options for everything to maintain interactive flow.
    5. correctAnswer: MUST match one of the options exactly.
    6. explanation: Step-by-step breakdown.
    7. hint: A subtle nudge.
    8. misconceptionAnalysis: Briefly explain WHY a student might choose the wrong options.

    CRITICAL: RESPONSE MUST BE IN ${language.toUpperCase()}.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  difficulty: { type: Type.STRING },
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctAnswer: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  hint: { type: Type.STRING },
                  misconceptionAnalysis: { type: Type.STRING }
                },
                required: ["type", "difficulty", "question", "options", "correctAnswer", "explanation", "hint", "misconceptionAnalysis"]
              }
            }
          },
          required: ["questions"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    return data.questions || [];
  } catch (error) {
    console.error("Exam Question Generation error:", error);
    return [];
  }
}

export async function analyzeMisconception(
  question: string,
  selectedAnswer: string,
  correctAnswer: string,
  explanation: string,
  language: string = "English"
) {
  try {
    const prompt = `Student answered incorrectly.
    Question: ${question}
    Correct Answer: ${correctAnswer}
    Student Answer: ${selectedAnswer}
    Standard Explanation: ${explanation}

    In ${language}:
    1. Detect the specific misunderstanding (Misconception).
    2. Explain why the student's answer is a common mistake.
    3. Provide a transformative "Aha!" moment explanation.
    4. Recommend one specific sub-topic for refresher.

    Return as a JSON:
    {
      "detectedMisconception": "...",
      "whyItIsWrong": "...",
      "transformativeExplanation": "...",
      "refresherTopic": "..."
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json"
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Misconception Analysis error:", error);
    return null;
  }
}

export async function generateChapter(board: string, grade: string, subject: string) {
  try {
    const prompt = `Generate a high-quality educational chapter for an Indian school student.
    Board: ${board}
    Grade: ${grade}
    Subject: ${subject}
    
    Choose a likely topic for this combination. 
    Return the output strictly in the following JSON format:
    {
      "id": "generated-id",
      "title": "Chapter Title",
      "explanation": "Detailed explanation...",
      "summary": "Brief summary...",
      "formulas": ["formula 1", "formula 2"],
      "importantQuestions": ["Q1", "Q2"],
      "quiz": {
        "quizId": "gen-quiz",
        "title": "Quiz Title",
        "questions": [
          {
            "question": "...",
            "options": ["A", "B", "C", "D"],
            "correctAnswer": "A",
            "explanation": "..."
          }
        ]
      }
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Chapter Generation Error:", error);
    return null;
  }
}

export async function generateQuestChallenge(chapter: string, subject: string, type: string, language: string = "English") {
  const prompt = `Generate a high-end educational mission for a "Challenges" game.
  Topic: ${chapter} (${subject})
  Task Type: ${type} (e.g. Quiz, Simulation, Puzzle, Equation Battle)
  Language: ${language}

  Return a STRICT JSON response:
  {
    "missionTitle": "Short catchy title in ${language}",
    "objective": "Clear mission goal in ${language}",
    "challenge": {
      "question": "A specific question or problem statement in ${language}",
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
      "correctAnswer": "Exact string of the correct option",
      "hint": "A subtle hint in ${language}"
    },
    "visualDescription": "Detailed description of a futuristic hologram visual for this concept",
    "aiAnalysis": "A brief analysis of WHY this concept is important in ${language}"
  }

  The challenge must be grade-appropriate and highly educational.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json"
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Quest Error:", error);
    throw error;
  }
}
