export interface GenerateAiOptions {
  prompt: string;
  role?: string;
  userName?: string;
  context?: {
    hostelName?: string;
    roomNumber?: string;
    complaintCategory?: string;
    mealType?: string;
    noticeTitle?: string;
    outpassType?: string;
    totalComplaints?: number;
    breachedComplaints?: number;
    totalRooms?: number;
    customData?: any;
  };
  history?: Array<{ role: string; content: string }>;
  geminiApiKey?: string;
  model?: string;
}

export async function generateAiResponse(options: GenerateAiOptions): Promise<string> {
  const { prompt, role = 'student', userName = 'User', context = {}, history = [], geminiApiKey, model = 'gemini-1.5-flash' } = options;
  const key = geminiApiKey || process.env.GEMINI_API_KEY;

  if (key && key.trim().length > 10) {
    try {
      const systemPrompt = `You are HostelVoice AI Copilot, the intelligent, polite, and helpful assistant for ${context.hostelName || 'Aryabhata Campus Hostel'}.
Current User: ${userName} (Role: ${role}, Room: ${context.roomNumber || 'General Resident'}).
Context: ${JSON.stringify(context)}.
Respond conversationally, helpfully, directly, and accurately. When asked a question, answer the question directly. When asked to draft something, provide a well-structured institutional draft.`;

      // Build conversation contents for Gemini API
      const contents = [];
      // Include system instruction in the first user turn or system_instruction if supported
      const formattedHistory = history.slice(-6).map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));

      contents.push(...formattedHistory);
      contents.push({
        role: 'user',
        parts: [{ text: `${contents.length === 0 ? `[Instruction: ${systemPrompt}]\n\n` : ''}${prompt}` }]
      });

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1200,
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text && text.trim().length > 0) {
          return text.trim();
        }
      }
    } catch (err) {
      console.warn('Gemini API call failed, falling back to built-in intelligent engine:', err);
    }
  }

  // Built-in Intelligent Conversational Hostel Engine
  return generateBuiltinHostelAiResponse(prompt, role, userName, context);
}

function generateBuiltinHostelAiResponse(rawPrompt: string, role: string, userName: string, context: any): string {
  const prompt = rawPrompt.trim();
  const lower = prompt.toLowerCase();

  // 1. GREETINGS & CASUAL HELLO
  if (/^(hi|hello|hey|heya|good\s*(morning|afternoon|evening)|yo|hola|greetings)(\s*!|\s*\.|\s*there|\s*ai|\s*copilot)?$/i.test(lower)) {
    const roleGreeting = 
      role === 'student' ? `Resident ${userName}` :
      role === 'chief_warden' ? `Rector ${userName}` :
      role === 'mess_incharge' ? `Catering Head ${userName}` :
      role === 'maintenance_incharge' ? `Maintenance Head ${userName}` :
      role === 'cleaning_incharge' ? `Housekeeping Head ${userName}` :
      role === 'security_guard' ? `Security Officer ${userName}` :
      role === 'fees_incharge' ? `Accounts Officer ${userName}` : userName;

    return `👋 Hello **${roleGreeting}**! How can I assist you today?

Here are some things I can help you with:
• Check **mess timings**, menus, and nutrition
• Draft or formalize **gate outpass requests**
• Polish **maintenance or food complaints** with proper urgency
• Draft institutional **warden circulars and notices**
• Answer questions about **hostel rules, fees, and staff contacts**

Feel free to ask me anything!`;
  }

  // 2. WHO ARE YOU / WHAT CAN YOU DO
  if (/who\s*are\s*you|what\s*(are\s*you|can\s*you\s*do)|what\s*is\s*hostelvoice|introduce\s*yourself/i.test(lower)) {
    return `🤖 I am **HostelVoice AI Copilot**, the built-in intelligent assistant for **${context.hostelName || 'Aryabhata Campus Hostel'}**.

**My Capabilities**:
1. **Student Support**: Guidance on gate passes, mess menus, fee payments, and polishing complaints for rapid SLA turnaround.
2. **Kitchen & Catering**: Formulating balanced diet recipes, estimating grocery indents based on attendance skips, and drafting grievance responses.
3. **Administration & Wardens**: Drafting formal notices, analyzing SLA breach patterns, and room allocation policies.
4. **Maintenance & Hygiene**: Equipment troubleshooting (geysers, MCBs, plumbing) and sanitization inspection protocols.

Ask me any question in plain English, and I will assist you immediately!`;
  }

  // 3. EXPLICIT DRAFTING: NOTICE / CIRCULAR
  if (/(draft|write|create|issue|publish|format)\s+(a\s+)?(formal\s+)?(notice|circular|announcement|directive)/i.test(lower)) {
    const topic = prompt.replace(/(draft|write|create|issue|publish|format)\s+(a\s+)?(formal\s+)?(notice|circular|announcement|directive)\s*(on|for|about|regarding)?/i, '').trim() || 'General Decorum & Operations';
    const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    
    return `📢 **OFFICIAL HOSTEL CIRCULAR**
**Ref No**: ARY/CIR/2026/${Math.floor(100 + Math.random() * 900)}
**Date**: ${today}

**Subject: ${topic.charAt(0).toUpperCase() + topic.slice(1)}**

Dear Residents and Staff Members,

This is to formally notify all occupants of **${context.hostelName || 'Aryabhata Campus Hostel'}** regarding the subject mentioned above.

1. **Protocol & Guidelines**:
   All residents are expected to strictly adhere to institutional decorum. ${topic.charAt(0).toUpperCase() + topic.slice(1)}.
2. **Timeline & Enforcement**:
   These directives take effect immediately and will be monitored by respective Floor Incharges and Security Staff.
3. **Inquiries & Compliance**:
   Violations will attract disciplinary action as per the Student Code of Conduct. For questions, please reach out to the Warden Office.

Issued by Order of:
**Chief Warden Office**
${context.hostelName || 'Aryabhata Campus Hostel'}`;
  }

  // 4. EXPLICIT DRAFTING: POLISH COMPLAINT / GRIEVANCE
  if (/(polish|enhance|rephrase|format|write|draft)\s+(a\s+)?(complaint|grievance|ticket)/i.test(lower) || lower.startsWith('✨ polish')) {
    const cleanPrompt = prompt.replace(/✨\s*polish\s*(my\s*)?(complaint\s*:?)?/i, '').replace(/(polish|enhance|rephrase|format|write|draft)\s+(a\s+)?(complaint|grievance|ticket)\s*(for|about|on)?/i, '').trim();
    const room = context.roomNumber ? `in Room ${context.roomNumber}` : '';
    const category = context.complaintCategory || (cleanPrompt.toLowerCase().includes('water') ? 'Water Supply & Plumbing' : cleanPrompt.toLowerCase().includes('food') || cleanPrompt.toLowerCase().includes('dal') ? 'Mess Food Quality' : cleanPrompt.toLowerCase().includes('clean') ? 'Room & Washroom Housekeeping' : 'Hostel Maintenance');

    return `📝 **Official Grievance Ticket Draft**:

**Ticket Title**: Maintenance Request: ${cleanPrompt.slice(0, 50)} ${room}
**Department**: ${category}
**SLA Priority**: High (Standard Resolution Window: 4 Hours)

**Detailed Description**:
I am writing to formally report an issue regarding: ${cleanPrompt} ${room}. This condition is causing significant disruption to daily academic routine and personal living comfort. 

**Observed Symptoms**:
• Issue persists consistently and requires direct inspection by assigned incharge.
• Preventive technical check requested to prevent recurrence.
• Prompt technician dispatch appreciated under standard SLA guarantee.

Reported by:
**${userName}** (Resident, Room ${context.roomNumber || '304'})`;
  }

  // 5. EXPLICIT DRAFTING: OUTPASS / GATE PASS APPLICATION
  if (/(draft|write|apply|create|generate)\s+(a\s+)?(outpass|gate\s*pass|leave\s*application|permission\s*letter)/i.test(lower)) {
    const reason = prompt.replace(/(draft|write|apply|create|generate)\s+(a\s+)?(outpass|gate\s*pass|leave\s*application|permission\s*letter)\s*(for|to|about)?/i, '').trim() || 'Personal / Academic Purpose';

    return `🎫 **Student Gate Outpass Application**:

**To**: Chief Warden / Main Gate Security Officer
**Hostel**: ${context.hostelName || 'Aryabhata Campus Hostel'}
**Applicant**: ${userName} (Room ${context.roomNumber || '304'})

**Subject**: Gate Departure Permission - ${reason}

Respected Authorities,
I kindly request gate clearance for: **${reason}**. 
I confirm that my parents/local guardian are fully informed of this departure. I will abide by all campus safety rules and verify my return code at the Main Gate before the designated reporting hour.

• **Emergency Contact Verified**: Yes (On Record)
• **Gate Verification Mode**: Digital 21+ Pass Code
• **Expected Return**: Before 21:30 PM (or approved weekend window)

Sincerely,
**${userName}**`;
  }

  // 6. MESS TIMINGS & FOOD INQUIRIES
  if (/time|timing|schedule|when/i.test(lower) && /breakfast|lunch|dinner|snack|meal|mess|food|eat/i.test(lower)) {
    return `🍽️ **Hostel Mess Meal Timings**:

• **Breakfast**: 07:30 AM – 09:30 AM
• **Lunch**: 12:30 PM – 02:30 PM
• **Evening Snacks**: 05:00 PM – 06:00 PM
• **Dinner**: 08:00 PM – 09:30 PM

💡 **Helpful Tips**:
- The dining hall closes promptly at 09:30 PM for sanitization.
- You can mark **Meal Skips** in your Student Portal up to 2 hours before service to help our kitchen eliminate food waste!`;
  }

  // 7. MENU & DIET QUESTIONS
  if (/what\s*(is|are)\s*(today|for|the)?\s*(menu|food|breakfast|lunch|dinner|meal)/i.test(lower) || /today('?s)?\s*(menu|food|meal)/i.test(lower)) {
    return `📋 **Today's Official Hostel Menu**:

• **Breakfast (07:30 - 09:30)**: Idli & Crispy Medu Vada with Coconut Chutney, Sambar, Fresh Papaya, Tea/Coffee.
• **Lunch (12:30 - 14:30)**: Steamed Basmati Rice, Yellow Moong Dal Tadka, Aloo Gobhi Matar, Fresh Phulka Rotis, Dahi, Green Salad.
• **Evening Snacks (17:00 - 18:00)**: Hot Veg Poha with roasted peanuts, Masala Chai.
• **Dinner (20:00 - 21:30)**: Shahi Paneer, Jeera Rice, Whole Wheat Rotis, Mix Veg Salad, Gulab Jamun sweet.

🗳️ *Democratic Voting*: You can vote for upcoming weekend meals in the **Mess Voting Polls** tab in your Student Portal!`;
  }

  // 8. OUTPASS / GATE PASS / CURFEW RULES
  if (/curfew|outpass|gate\s*pass|leave|timing|late\s*entry|night\s*out|can\s*i\s*(go|leave)/i.test(lower)) {
    return `🚪 **Campus Gate & Outpass Rules**:

• **Standard Evening Curfew**: **21:30 PM** (9:30 PM) for all residents.
• **Adult Resident Policy (Age 21+)**: Instant 1-click independent digital pass code generation via the Student Portal (no warden physical signature required).
• **Reporting Return**: Always report to Officer Bahadur Singh at the Main Gate to log your arrival timestamp.
• **Weekend Overnight Leave**: Must be submitted at least 6 hours in advance with parent confirmation on record.
• **Emergency Contact**: Main Security Hotline extension 101 or +91 98765 00000.`;
  }

  // 9. HOW TO FILE A COMPLAINT / RESOLUTION TIME (SLA)
  if (/how\s*(to|can\s*i)\s*(file|raise|lodge|report|make)\s*(a\s*)?(complaint|grievance|issue)/i.test(lower) || /sla|resolution\s*time|turnaround/i.test(lower)) {
    return `⚡ **How Grievance Routing & SLAs Work in HostelVoice**:

1. **How to Raise a Ticket**:
   - Go to your **Student Portal** -> **Complaints** tab.
   - Click **'+ Raise New Grievance'**.
   - Select the category (Food, Hot Water, Room Cleaning, Plumbing, or Electrical).
   - Enter your room number and issue (or click **✨ AI Polish Grievance**).

2. **Direct Incharge Assignment**:
   - Your complaint immediately pings the responsible incharge's queue with an active **4-Hour SLA Timer**.

3. **Escalation Protocol**:
   - If an incharge ignores a complaint past the SLA window, the ticket automatically turns red and escalates to **Chief Warden Dr. Kulkarni** with institutional penalty tracking!`;
  }

  // 10. FEES & PAYMENT QUESTIONS
  if (/fee|dues|payment|pay|receipt|balance|upi|qr|installment/i.test(lower)) {
    return `💳 **Hostel Fees & Payment Guide**:

• **What Fees Cover**: Room rent, electricity/water utilities, 4 meals daily catering, and campus high-speed Wi-Fi.
• **How to Pay**:
  1. Navigate to **Student Portal** -> **Fees** tab.
  2. Click **'Pay Fee Online'** to scan the official College UPI QR Code.
  3. Pay via UPI (GPay, PhonePe, Paytm, etc.).
  4. Paste your 12-digit UTR Transaction ID into the portal.
• **Receipt Generation**:
  - Fee Incharge Mr. Satish Chandra verifies the bank credit and generates an official digitally stamped PDF receipt ('RCP-2026-XXXX').
• **Concessions**: Need-based installments can be requested at the Chief Warden Office with income proof.`;
  }

  // 11. STAFF & CONTACT DIRECTORY
  if (/who\s*is|contact|phone|number|warden|incharge|guard|staff|directory|reach/i.test(lower) && /warden|incharge|cook|chef|guard|officer|staff|rector/i.test(lower)) {
    return `📞 **Official Hostel Administration Directory**:

• **Chief Warden / Rector**: Dr. S. Kulkarni (ID: WARDEN-01)
  - Office: Main Admin Building, Ground Floor • DOB: 1970-05-15
• **Mess & Food Incharge**: Mr. Ramesh Verma (ID: INC-MESS)
  - Direct responsible for meal taste, diet, and kitchen staff
• **Hot Water & Maintenance Incharge**: Mr. Rajesh Kumar (ID: INC-WATER)
  - Geysers, electrical risers, plumbing repairs
• **Cleaning & Housekeeping Incharge**: Mrs. Shanti Devi (ID: INC-CLEAN)
  - Room cleaning schedules, corridor disinfection
• **Main Gate Security Officer**: Officer Bahadur Singh (ID: INC-GATE)
  - Gate pass verification, campus perimeter, late entries
• **Fees & Accounts Desk**: Mr. Satish Chandra (ID: INC-FEES)
  - Fee audits, receipts, concessions, and onboarding verification`;
  }

  // 12. STUDY, EXAMS & HOSTEL LIFE ADVICE
  if (/study|exam|prepare|roommate|sleep|peace|noise|rules|friend/i.test(lower)) {
    return `📚 **Hostel Study & Living Guidelines**:

• **Quiet Hours**: Strict silence hours are enforced from **22:00 PM to 06:00 AM** in all resident blocks to support academic study.
• **Reading Rooms**: The 24/7 Air-Conditioned Central Study Hall on the 1st Floor remains open throughout exam periods.
• **Roommate Harmonization**:
  - Agree on shared lighting and sleep hours with your roommate.
  - Keep music and video calls on headphones after 21:00.
  - In case of unresolved disputes, request a mediation slot with Floor Warden.
• **Health & Hydration**: Drink filtered water from the UV coolers located on each floor landing.`;
  }

  // 13. RECIPE & DIET SUGGESTION (KITCHEN)
  if (/diet|recipe|nutrition|protein|calories|healthy/i.test(lower)) {
    return `🥗 **AI Balanced Nutrition & High-Protein Formulation**:

• **Protein Target**: 24g – 28g per student per meal.
• **Recommended Macro Distribution**:
  - Grains: 50% (Whole Wheat Phulkas + Steamed Sona Masoori Rice)
  - Protein: 30% (Sprouted Moong Salad, Paneer Bhurji / Rajma / Slow-simmered Yellow Dal)
  - Fiber & Micronutrients: 20% (Seasonal greens, cucumber-tomato salad with lemon Himalayan salt)
• **Kitchen Advisory**:
  - Keep cooking oil below 15ml per serving using low smoking-point cold-pressed oil.
  - Maintain sodium below 4.5g daily to prevent lethargy during afternoon study sessions.
  - Retain vegetable blanching water for dal gravies to preserve essential B-complex vitamins.`;
  }

  // 14. GROCERY & KITCHEN CALCULATION
  if (/grocery|groceries|indent|quantity|quantities|procure|vegetable/i.test(lower)) {
    return `📦 **AI Kitchen Grocery Estimation (Attendance-Adjusted)**:

• **Active Diners**: 220 Students (factoring in 32 meal skips logged on app)
• **Key Requirements**:
  - Sona Masoori Rice: 28 kg
  - Whole Wheat Atta: 36 kg (~3 phulkas per student)
  - Arhar & Moong Dal: 14 kg
  - Fresh Seasonal Vegetables: 28 kg + 12 kg Potatoes
  - Fresh Milk & Dahi: 45 Litres
• **Procurement Cost**: Approximately ₹16,800
• **Smart Wastage Prevention**: Factoring in meal skips saved ~₹3,400 in surplus procurement today!`;
  }

  // 15. DEFAULT INTELLIGENT HELPFUL ASSISTANT RESPONSE
  return `💡 **HostelVoice AI Guidance**:

Regarding your question: "${prompt}"

• **Response**:
  - As part of **${context.hostelName || 'Aryabhata Campus Hostel'}**, you have full access to real-time grievance tracking, verified digital ID cards, democratic mess voting, and instant gate clearances.
  - If you need to take an action right now, you can open your respective portal tabs or press **Alt+S** to configure system preferences.

• **How I Can Assist You Next**:
  - Type *"What is today's menu?"* to view meal schedules.
  - Type *"How to apply for outpass?"* for step-by-step gate pass instructions.
  - Type *"Draft notice regarding [topic]"* to generate an institutional circular.
  - Type *"Polish complaint: [brief issue]"* to format a high-priority grievance ticket.`;
}
