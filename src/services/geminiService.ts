import { GoogleGenAI, Type } from "@google/genai";
import { LocationData } from "../types";

const ECOSYSTEMS_LIST = `
🌲 Forests & Uplands (Terrestrial)
- Pine Flatwoods: The most widespread ecosystem in the state. These are characterized by open canopies of longleaf and slash pines with a thick understory of saw palmetto and wiregrass.
- Scrub: Florida's version of a desert. Found on ancient inland sand dunes, this dry, nutrient-poor ecosystem is home to highly specialized, drought-tolerant plants and rare wildlife like the Florida Scrub-Jay.
- Hardwood Hammocks: Dense, broad-leafed forest patches that grow on slightly elevated land. This slight elevation protects them from seasonal flooding and fires. They are temperate in Northern Florida and tropical in South Florida.
- Sandhills: Dry, sandy upland regions dominated by widely spaced longleaf pines and turkey oaks. They rely on frequent, low-intensity natural fires to keep the underbrush clear.
- Dry Prairies: Vast, treeless plains of grasses, wildflowers, and low shrubs. They look similar to midwestern plains but are unique to the subtropics.
- Pine Rocklands: An endangered ecosystem found almost exclusively in South Florida and the Keys, where pine trees grow directly out of rugged limestone bedrock.

💧 Freshwater & Wetlands
- Freshwater Marshes: Broad, shallow, treeless wetlands dominated by emergent plants like sawgrass, lilies, and reeds. The Everglades is the largest and most famous example of this.
- Cypress Swamps: Deep, flooded forested wetlands dominated by towering bald cypress and pond cypress trees, heavily draped in Spanish moss.
- Freshwater Springs: Florida has the largest concentration of freshwater springs in the world. These pump crystal-clear, constant-temperature water directly from the underground Floridan Aquifer.
- Freshwater Sloughs (Pronounced "Slews"): Slow-moving, naturally occurring deep-water channels that serve as the main arteries for water flowing through marshy areas.
- Bottomland Hardwood Forests: Seasonally flooded forests sitting along river floodplains, rich in silt and clay deposited by the river waters.

🌊 Coastal & Marine
- Mangrove Swamps: Coastal wetlands dominated by highly salt-tolerant mangrove trees. Their tangled root systems protect shorelines from hurricane erosion and serve as vital nurseries for marine life.
- Coral Reefs: The Florida Reef Tract is the only living coral barrier reef in the continental United States, supporting massive amounts of marine biodiversity.
- Beaches, Dunes, and Coastal Strand: Highly dynamic, wind-swept sandy shores stabilized by plants like sea oats. They are critical nesting habitats for sea turtles and shorebirds.
- Estuaries: Highly productive transition zones where freshwater rivers mix with the salty ocean.
- Salt Marshes: Coastal wetlands flooded and drained by tidal saltwater, filled with dense, salt-tolerant grasses.
`;

const SNAKES_LIST = `
🌳 The Climbers (Canopy & Hammocks)
- Corn Snake (Pantherophis guttatus) – A beautiful, docile constrictor often found in pine flatwoods and agricultural areas.
- Yellow Rat Snake (Pantherophis alleghaniensis) – A fantastic climber commonly spotted in oak hammocks and cypress swamps.
- Rough Green Snake (Opheodrys aestivus) – A highly camouflaged, slender snake that hunts insects in low-hanging branches near the water.

🍂 The Ground Dwellers (Scrub, Sandhills & Pinelands)
- Southern Black Racer (Coluber constrictor priapus) – An incredibly fast, active daytime hunter found in almost every dry habitat in the state.
- Eastern Coachwhip (Masticophis flagellum) – A very long, lightning-fast snake that thrives in the hot, dry Florida scrub and sandhills.
- Eastern Indigo Snake (Drymarchon couperi) – North America's longest native snake. A heavy-bodied, federally threatened species that relies on gopher tortoise burrows.
- Florida Pine Snake (Pituophis melanoleucus mugitus) – A powerful burrower native to dry pine flatwoods, known for its loud hiss.
- Eastern Hognose Snake (Heterodon platirinos) – Famous for its dramatic defensive displays (playing dead or flattening its neck like a cobra), commonly found in sandy soils.

👑 The Kings & Mimics (Varied Habitats)
- Florida Kingsnake (Lampropeltis getula floridana) – A powerful constrictor that eats venomous snakes, often found near swamps and bottomland forests.
- Scarlet Kingsnake (Lampropeltis elapsoides) – A harmless mimic of the venomous Coral Snake, usually hiding under rotting logs or bark.
- Scarlet Snake (Cemophora coccinea) – Another Coral Snake mimic, but with a solid white belly, often found burrowing in sandy soils.

💧 The Moisture Lovers (Swamps, Sloughs & Mud)
- Mud Snake (Farancia abacura) – A stunning, glossy black snake with a bright red-checkered belly that thrives in the muddy edges of cypress swamps.
- Rainbow Snake (Farancia erytrogramma) – A highly aquatic and secretive snake found in clear spring runs and rivers, known for eating eels.
- Ring-necked Snake (Diadophis punctatus) – A tiny, common snake with a bright orange/yellow ring around its neck, found under damp leaf litter.
- Florida Brown Snake (Storeria victa) – A small, secretive snake that thrives in damp environments, frequently found hiding under debris near freshwater marshes.

⚠️ The Pit Vipers (Family: Viperidae) — VENOMOUS
- Eastern Diamondback Rattlesnake (Crotalus adamanteus): The largest venomous snake in North America. Thrives in dry pine flatwoods and scrub.
- Florida Cottonmouth / Water Moccasin (Agkistrodon conanti): Semi-aquatic and highly venomous.
- Dusky Pygmy Rattlesnake (Sistrurus miliarius barbouri): A tiny, beautifully patterned rattler with a buzz that sounds more like a buzzing insect than a traditional rattle.
- Timber Rattlesnake (Crotalus horridus): Found only in the hardwood hammocks and river bottoms of northern Florida.
- Southern Copperhead (Agkistrodon contortrix): Restricted to the panhandle; prefers forested areas near swamps or rivers.

🛑 The Elapids (Family: Elapidae) — VENOMOUS
- Eastern Coral Snake (Micrurus fulvius): Secretive and fossorial (burrowing). Often found under leaf litter in pine flatwoods and hardwood hammocks.

🌊 True Water & Garter Snakes (Family: Natricidae)
- Florida Banded Water Snake (Nerodia fasciata): A heavy-bodied, non-venomous snake that thrives in swamps and lakes.
- Brown Water Snake (Nerodia taxispilota): An excellent climber.
- Eastern Garter Snake (Thamnophis sirtalis): Extremely common across the state, often found in damp grasses and suburban areas.

🦖 The Established Invasives (Families: Pythonidae & Boidae)
- Burmese Python (Python bivittatus): A massive constrictor thriving in the Everglades.
- Boa Constrictor (Boa constrictor): Smaller but established populations exist in the tropical hardwood hammocks of South Florida.
`;

const getApiKey = () => {
  if (typeof window !== 'undefined' && (window as any).process?.env?.API_KEY) {
    return (window as any).process.env.API_KEY;
  }
  return process.env.GEMINI_API_KEY;
};

export async function getLocationData(location: string): Promise<LocationData> {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `You are an expert Florida herpetologist. From the following list of Florida ecosystems, select the 4 to 6 most relevant ecosystems that are actually found in or near ${location}, Florida. For each selected ecosystem, provide its name and description exactly as written in the list. Then, from the provided list of snakes, select ALL specific snakes that are highly accurate for BOTH that specific ecosystem AND the geographic region of ${location}. 

CRITICAL GEOGRAPHIC RULES:
- Pay close attention to geographic restrictions mentioned in the descriptions or known to you.
- For example, Southern Copperheads are restricted to the panhandle, and Timber Rattlesnakes are in northern Florida, so they MUST NOT appear in Naples, Florida City, or Orlando.
- Ensure you include the snake's name and its description exactly as written in the list.
- Do not artificially limit the number of snakes; include all that naturally belong there from the list.
- For each snake, provide an in-depth "findingTips" object with specific, actionable advice on how to spot this specific snake in this ecosystem. Include:
  - "whereToLook": Specific microhabitats (e.g., "Under rotting oak logs near the water's edge", "Lower branches of cypress trees").
  - "whatToLookFor": Visual cues and behaviors (e.g., "Coiled tightly in leaf litter matching its pattern", "Basking on limestone rocks").
  - "bestTime": The optimal time of day and weather conditions (e.g., "Early morning just after sunrise", "Warm, humid nights after rain").

List of Ecosystems:
${ECOSYSTEMS_LIST}

List of Snakes:
${SNAKES_LIST}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          location: { type: Type.STRING },
          ecosystems: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: "Name of the ecosystem" },
                description: { type: Type.STRING, description: "Brief description of the ecosystem" },
                reptiles: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      description: { type: Type.STRING },
                      findingTips: { 
                        type: Type.OBJECT, 
                        description: "In-depth tips for how to find the snake in this ecosystem",
                        properties: {
                          whereToLook: { type: Type.STRING, description: "Specific microhabitats to check" },
                          whatToLookFor: { type: Type.STRING, description: "Visual cues and behaviors to look for" },
                          bestTime: { type: Type.STRING, description: "Optimal time of day and weather conditions" }
                        },
                        required: ["whereToLook", "whatToLookFor", "bestTime"]
                      }
                    },
                    required: ["name", "description", "findingTips"]
                  }
                }
              },
              required: ["name", "description", "reptiles"]
            }
          }
        },
        required: ["location", "ecosystems"]
      }
    }
  });

  let jsonStr = response.text || "{}";
  const jsonMatch = jsonStr.match(/```json\n([\s\S]*?)\n```/);
  if (jsonMatch) {
    jsonStr = jsonMatch[1];
  } else {
    const genericMatch = jsonStr.match(/```\n([\s\S]*?)\n```/);
    if (genericMatch) {
      jsonStr = genericMatch[1];
    }
  }
  
  try {
    return JSON.parse(jsonStr) as LocationData;
  } catch (e) {
    console.error("Failed to parse JSON:", jsonStr);
    throw e;
  }
}

export async function generateEcosystemImage(location: string, ecosystem: string): Promise<string> {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-image-preview',
    contents: {
      parts: [
        { text: `A photorealistic, high-quality image of a ${ecosystem} ecosystem in ${location}, Florida. The environment should look natural and suitable for finding reptiles. Wide angle, nature photography.` }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
        imageSize: "1K"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
}

export async function generateSnakeImage(snakeName: string, ecosystem: string, location: string): Promise<string> {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-image-preview',
    contents: {
      parts: [
        { text: `A photorealistic, high-quality, close-up image of a ${snakeName} in a ${ecosystem} ecosystem in ${location}, Florida. Natural lighting, highly detailed, wildlife photography.` }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
        imageSize: "1K"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
}

export async function editEcosystemImage(base64Image: string, prompt: string): Promise<string> {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });

  const [prefix, data] = base64Image.split(',');
  const mimeType = prefix.split(':')[1].split(';')[0];

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-image-preview',
    contents: {
      parts: [
        {
          inlineData: {
            data: data,
            mimeType: mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
        imageSize: "1K"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
}
