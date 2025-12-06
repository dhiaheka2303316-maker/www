import { GoogleGenAI } from "@google/genai";
import { AtomInstance, Bond, BondType } from '../types';
import { ELEMENTS } from '../constants';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const getMoleculeAnalysis = async (atoms: AtomInstance[], bonds: Bond[]) => {
  if (!apiKey) {
    return "API Key is missing. Please configure the environment to use the AI tutor.";
  }

  // Construct a description of the current scene
  const atomDescriptions = atoms.map(a => {
    const el = ELEMENTS[a.elementSymbol];
    return `${el.name} (ID: ${a.id.slice(0,4)})`;
  });

  const bondDescriptions = bonds.map(b => {
    const a1 = atoms.find(a => a.id === b.atom1Id);
    const a2 = atoms.find(a => a.id === b.atom2Id);
    if (!a1 || !a2) return '';
    return `Bond between ${ELEMENTS[a1.elementSymbol].name} and ${ELEMENTS[a2.elementSymbol].name} (${b.type})`;
  }).filter(Boolean);

  const prompt = `
    You are an enthusiastic and clear high school chemistry tutor.
    A student has built a molecule or collection of atoms in a simulator.

    Current Atoms: ${atomDescriptions.join(', ')}
    Current Bonds: ${bondDescriptions.join(', ')}

    Please provide a brief, engaging analysis (max 3 sentences).
    1. Identify the molecule if possible (e.g., H2O, NaCl, O2).
    2. Explain the nature of the bonds (Ionic vs Covalent) and why they formed based on electronegativity.
    3. Mention one cool real-world fact about this substance.

    If it's just random atoms with no bonds, encourage them to connect compatible atoms (like Na + Cl or 2 H + O).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm having trouble analyzing your molecule right now. Try adding more atoms!";
  }
};

export const getChatResponse = async (history: string[], message: string) => {
    if (!apiKey) return "API Key missing.";
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `
            System: You are a friendly chemistry tutor for high schoolers. Keep answers concise (under 50 words) and fun.
            History: ${history.join('\n')}
            User: ${message}
            `
        });
        return response.text;
    } catch (e) {
        return "Sorry, I can't answer that right now.";
    }
}
