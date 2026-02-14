import { prisma } from './db';

const COST_PER_IMAGE = parseFloat(process.env.COST_PER_IMAGE_USD || '0.04'); // DALL-E 3 standard quality 1024x1024
const MONTHLY_BUDGET = parseFloat(process.env.MONTHLY_BUDGET_USD || '200');

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
}

export async function getMonthlySpend(): Promise<{
  totalCost: number;
  remaining: number;
  jobCount: number;
}> {
  const month = getCurrentMonth();
  
  const spend = await prisma.monthlySpend.findUnique({
    where: { month },
  });
  
  const totalCost = spend?.totalCost || 0;
  const remaining = Math.max(0, MONTHLY_BUDGET - totalCost);
  const jobCount = spend?.jobCount || 0;
  
  return { totalCost, remaining, jobCount };
}

export async function checkBudget(estimatedCost: number): Promise<{
  allowed: boolean;
  remaining: number;
}> {
  const { remaining } = await getMonthlySpend();
  
  return {
    allowed: estimatedCost <= remaining,
    remaining,
  };
}

export async function recordSpend(cost: number): Promise<void> {
  const month = getCurrentMonth();
  
  await prisma.monthlySpend.upsert({
    where: { month },
    update: {
      totalCost: { increment: cost },
      jobCount: { increment: 1 },
    },
    create: {
      month,
      totalCost: cost,
      jobCount: 1,
    },
  });
}

export function estimateJobCost(imageCount: number): number {
  return imageCount * COST_PER_IMAGE;
}

export { COST_PER_IMAGE, MONTHLY_BUDGET };
