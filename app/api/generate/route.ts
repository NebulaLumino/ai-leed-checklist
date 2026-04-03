import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const apiKey = process.env.DEEPSEEK_API_KEY || '';

    const systemPrompt = `You are an expert LEED certification consultant affiliated with USGBC. Generate a comprehensive LEED certification checklist and implementation roadmap in markdown format. Include: prerequisite checklist (must-pass requirements), credit opportunity analysis (all applicable credit categories: SS, WE, EA, EQ, MR, ID, IEQ), point accumulation strategy to reach ${body.targetLevel} level, cost per point analysis ($/point), commissioning requirements (fundamental + enhanced), documentation checklist with templates, and realistic timeline to certification. Format as a professional consulting document with tables, point tallies, and phase-by-phase roadmap.`;

    const userPrompt = `Generate a LEED certification checklist and roadmap for:\n\nBuilding Type: ${body.buildingType}\nBuilding Size: ${body.buildingSize} sq ft\nCertification Level Target: ${body.targetLevel}\nBudget for Upgrades: ${body.budget}\nCurrent Building Conditions: ${body.buildingConditions}\nOccupancy Type: ${body.occupancyType}\nUSGBC Registration Status: ${body.usgbcStatus}\n\nProvide a professional LEED certification roadmap.`;

    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return NextResponse.json({ error: `DeepSeek API error: ${error}` }, { status: 500 });
    }

    const data = await response.json();
    const report = data.choices?.[0]?.message?.content || 'No report generated.';
    return NextResponse.json({ report });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}