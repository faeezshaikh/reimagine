import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const presets = [
  // Room presets
  {
    name: 'Modern Minimal',
    category: 'room',
    description: 'Clean lines, neutral palette, minimal furniture',
    prompt: 'Transform this room into a modern minimal interior with clean lines, neutral colors (white, beige, grey), minimal furniture, and sleek contemporary design. Maintain the room layout and windows. Photorealistic architectural photography style.',
  },
  {
    name: 'Scandinavian Cozy',
    category: 'room',
    description: 'Warm woods, natural textures, hygge vibes',
    prompt: 'Redesign this room in Scandinavian style with light wood floors, cozy textiles, neutral warm colors, natural materials, plants, and hygge atmosphere. Keep the room structure intact. Photorealistic interior design photography.',
  },
  {
    name: 'Industrial Loft',
    category: 'room',
    description: 'Exposed brick, metal accents, urban aesthetic',
    prompt: 'Transform this room into an industrial loft style with exposed brick walls, metal fixtures, concrete elements, vintage leather furniture, and Edison bulb lighting. Preserve the room layout. Photorealistic architectural photography.',
  },
  {
    name: 'Japandi',
    category: 'room',
    description: 'Japanese minimalism meets Scandinavian warmth',
    prompt: 'Redesign this room in Japandi style combining Japanese minimalism with Scandinavian warmth: natural wood, clean lines, neutral earth tones, tatami mats or low furniture, paper lanterns, and zen simplicity. Maintain room structure. Photorealistic.',
  },
  {
    name: 'Mid-Century Modern',
    category: 'room',
    description: 'Retro 50s-60s design with organic shapes',
    prompt: 'Transform this room into mid-century modern style with retro furniture (Eames-style chairs), organic curved shapes, teak wood, mustard and olive accents, sunburst clocks, and 1950s-60s aesthetic. Keep room layout. Photorealistic interior photography.',
  },
  
  // Garden presets
  {
    name: 'Modern Minimal Landscape',
    category: 'garden',
    description: 'Geometric beds, structural plants, clean hardscape',
    prompt: 'Redesign this outdoor space as a modern minimal landscape with geometric planting beds, structural evergreens, clean-lined hardscape (concrete pavers or gravel), minimal color palette, and contemporary outdoor furniture. Maintain the yard layout and boundaries. Photorealistic landscape photography.',
  },
  {
    name: 'Mediterranean Garden',
    category: 'garden',
    description: 'Drought-tolerant plants, terracotta, lavender',
    prompt: 'Transform this yard into a Mediterranean garden with drought-tolerant plants (lavender, olive trees, rosemary), terracotta pots, gravel paths, warm stone paving, and sun-loving flowering plants. Preserve the space layout. Photorealistic garden photography.',
  },
  {
    name: 'English Cottage Garden',
    category: 'garden',
    description: 'Lush perennials, climbing roses, romantic pathways',
    prompt: 'Redesign this outdoor space as an English cottage garden with abundant perennial flowers, climbing roses, informal curved paths, mixed borders, cottage-style fencing, and romantic lush planting. Keep the yard boundaries. Photorealistic garden photography.',
  },
  {
    name: 'Zen Garden',
    category: 'garden',
    description: 'Raked gravel, bonsai, bamboo, tranquil aesthetic',
    prompt: 'Transform this yard into a Japanese zen garden with raked gravel or sand, carefully placed rocks, bonsai trees, bamboo, Japanese maples, simple water feature, and minimalist tranquil design. Maintain space layout. Photorealistic landscape photography.',
  },
  {
    name: 'Desert Xeriscape',
    category: 'garden',
    description: 'Cacti, succulents, rock mulch, water-wise',
    prompt: 'Redesign this outdoor space as a desert xeriscape garden with cacti, succulents, agave, drought-tolerant native plants, decorative rock mulch, and southwestern style. Water-wise and low-maintenance. Preserve yard layout. Photorealistic landscape photography.',
  },
];

async function main() {
  console.log('Seeding presets...');
  
  for (const preset of presets) {
    await prisma.preset.upsert({
      where: { 
        // Use compound unique if exists, otherwise create
        id: preset.name.toLowerCase().replace(/\s+/g, '-'),
      },
      update: preset,
      create: {
        id: preset.name.toLowerCase().replace(/\s+/g, '-'),
        ...preset,
      },
    });
  }
  
  console.log(`✓ Seeded ${presets.length} presets`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
