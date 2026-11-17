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
      const systemPrompt = `You are HostelVoice AI Copilot for ${context.hostelName || 'Aryabhata Campus Hostel'}.
Current User: ${userName} (Role: ${role}, Title: ${getRoleDisplayTitle(role)}).
CRITICAL ROLE INSTRUCTION:
Tailor your answers completely to this specific user's job and role:
- If Maintenance / Electrical Incharge: Focus entirely on electrical circuits, 3-phase MCBs, geyser boilers, plumbing, technical repair action notes, and vendor RFQs. Do NOT give student advice (like outpasses or mess timings) unless specifically asked.
- If Mess / Catering Incharge: Focus on kitchen inventory, grocery calculations with skips, balanced diet menus, and food grievance replies.
- If Housekeeping / Cleaning Incharge: Focus on cleaning schedules, disinfectant chemical dilutions, and room cleaning dispatch.
- If Security Officer: Focus on gate pass verification, 21+ adult exits, curfew logs, and visitor security.
- If Fees Incharge: Focus on UPI UTR reconciliation, fee reminders, receipts, and accounts audits.
- If Chief Warden: Focus on institutional directives, circular drafting, SLA contractor penalties, and room allocations.
- If Student: Focus on student life, room facilities, mess meals, gate outpasses, and filing complaints.`;

      const contents = [];
      const formattedHistory = history.slice(-6).map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));

      contents.push(...formattedHistory);
      contents.push({
        role: 'user',
        parts: [{ text: `[System Instruction: ${systemPrompt}]\n\nUser Question: ${prompt}` }]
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

  // Built-in Intelligent Conversational Hostel Engine with 100% Strict Role Separation
  return generateBuiltinHostelAiResponse(prompt, role, userName, context);
}

function getRoleDisplayTitle(role: string): string {
  switch (role) {
    case 'maintenance_incharge': return 'Facilities & Electrical Maintenance Head';
    case 'mess_incharge': return 'Mess & Catering Operations Head';
    case 'cleaning_incharge': return 'Housekeeping & Cleanliness Incharge';
    case 'security_guard': return 'Main Gate Security Officer';
    case 'fees_incharge': return 'Fees & Accounts Audit Incharge';
    case 'chief_warden': return 'Chief Warden & Rector';
    case 'student': return 'Resident Student';
    default: return 'Hostel Member';
  }
}

function generateBuiltinHostelAiResponse(rawPrompt: string, role: string, userName: string, context: any): string {
  const prompt = rawPrompt.trim();
  const lower = prompt.toLowerCase();

  // =========================================================================
  // 1. GREETINGS & CASUAL HELLO (STRICTLY ROLE PERSONALIZED)
  // =========================================================================
  if (/^(hi|hello|hey|heya|good\s*(morning|afternoon|evening)|yo|hola|greetings)(\s*!|\s*\.|\s*there|\s*ai|\s*copilot)?$/i.test(lower)) {
    if (role === 'maintenance_incharge') {
      return `⚡ Hello **Mr. ${userName}**! I am your **Electrical, Water & Facilities Maintenance Copilot**.

Here is how I can assist your maintenance operations:
• **Electrical Troubleshooting**: 3-phase MCB trip analysis, load balancing, riser shaft safety
• **Water & Geysers**: Commercial boiler temperature drops, copper element scaling, pipe leaks
• **Repair Action Notes**: Draft concise technical resolution summaries for student tickets
• **SLA Tracking**: Resolve high-priority plumbing & electrical grievances before the 4-hour countdown expires
• **Vendor Indents**: Generate procurement RFQs for replacement parts, immersion coils, and valves

What equipment or ticket would you like to troubleshoot?`;
    }

    if (role === 'mess_incharge') {
      return `🍳 Hello **Mess & Catering Head ${userName}**! I am your **Kitchen Operations & Diet Copilot**.

Here is how I can assist your daily catering operations:
• **Diet Formulation**: Formulate balanced, high-protein weekly menus for 220 residents
• **Grocery Indents**: Calculate exact rice, dal, and vegetable quantities adjusted for student skips
• **Grievance Resolution**: Draft courteous and specific kitchen action notes for student food tickets
• **Hygiene & Inspections**: Standards for cooking oil freshness, vegetable storage, and food temp (>65°C)
• **Surplus Repurposing**: Delicious recipes to utilize leftover boiled rice and dal without waste

What kitchen task or menu planning can I assist you with today?`;
    }

    if (role === 'cleaning_incharge') {
      return `🧹 Hello **Housekeeping & Sanitation Incharge ${userName}**! I am your **Sanitation & Hygiene Copilot**.

Here is how I can assist your housekeeping management:
• **Cleaning Roster**: Organize daily room cleaning assignments for your 4 housekeeping staff
• **Chemical Ratios**: Accurate dilution tables for floor phenyl, bleach, and quaternary sanitizers
• **Washroom Maintenance**: Protocols for unclogging floor drains, P-traps, and odor elimination
• **Ticket Resolution**: Draft verified cleaning completion notes for student room complaints
• **Inspection Checklists**: Daily scorecards for corridor cleanliness, dustbins, and stairwells

How can I help you manage campus cleanliness today?`;
    }

    if (role === 'security_guard') {
      return `🛡️ Hello **Main Gate Security Officer ${userName}**! I am your **Campus Safety & Gate Copilot**.

Here is how I can assist your security checkpoint duties:
• **Gate Pass Verification**: Confirming digital pass codes & 21+ adult resident independent clearances
• **Incident Reporting**: Draft official security log entries for late arrivals past 21:30 curfew
• **Visitor Control**: Identity verification protocols, visitor vehicle parking, and reception parlor rules
• **Emergency Procedures**: Perimeter patrol schedules and 24/7 security hotline dispatch

What gate security protocol or incident can I assist you with?`;
    }

    if (role === 'fees_incharge') {
      return `💳 Hello **Accounts & Fee Incharge ${userName}**! I am your **Financial Audit & Fee Copilot**.

Here is how I can assist your accounts desk:
• **Payment Reminders**: Draft polite WhatsApp & email reminders for students with pending fee dues
• **Bank Reconciliation**: Verify 12-digit UPI UTR transaction codes against bank credits
• **Receipt Generation**: Generate official digitally stamped fee payment certificates
• **Concession Audits**: Criteria for reviewing student financial hardship & installment applications

What fee records or verification task would you like to review?`;
    }

    if (role === 'chief_warden') {
      return `👑 Hello **Chief Warden / Rector ${userName}**! I am your **Executive Governance & Oversight Copilot**.

Here is how I can assist your administration:
• **Institutional Directives**: Draft official circulars, exam study hours notices, and hostel codes of conduct
• **SLA Governance**: Analyze breached complaint patterns and enforce mess contractor financial penalties
• **Room & Bed Planning**: Optimize student allocations across units, branches, and academic years
• **Budget Review**: Sanction kitchen grocery requisitions and infrastructure repair proposals

What administrative directive or oversight task shall we address?`;
    }

    // Default student greeting
    return `👋 Hello **Resident ${userName}**! I am your **Student Living & Academic Copilot**.

Here is how I can assist your hostel life:
• **Complaints & Repairs**: Polish broken utility or mess tickets with 4-hour SLA tracking
• **Gate Passes & Outpasses**: Generate instant 21+ digital outpass codes for errands or weekend visits
• **Mess & Nutrition**: Check meal timings, today's menu, and vote in upcoming weekend dish polls
• **Study Decorum & Life**: Advice on quiet hours (after 22:00), exam preparation, and roommate disputes

What can I help you with in the hostel today?`;
  }

  // =========================================================================
  // 2. WHO ARE YOU / INTRODUCE YOURSELF (ROLE-AWARE)
  // =========================================================================
  if (/who\s*are\s*you|what\s*(are\s*you|can\s*you\s*do)|what\s*is\s*hostelvoice|introduce\s*yourself/i.test(lower)) {
    const roleTitle = getRoleDisplayTitle(role);
    return `🤖 I am **HostelVoice AI Copilot**, the specialized intelligence assistant for **${context.hostelName || 'Aryabhata Campus Hostel'}**.

You are currently logged in as **${userName}** (*${roleTitle}*). 

My responses are custom-tailored to your role:
${role === 'maintenance_incharge' 
  ? '• Supporting your electrical diagnostics, geyser boilers, water distribution, and repair notes.'
  : role === 'mess_incharge'
  ? '• Supporting your kitchen recipes, diet calculations, grocery procurement, and food grievance replies.'
  : role === 'cleaning_incharge'
  ? '• Supporting your housekeeping staff dispatch, chemical disinfectant dosing, and hygiene scorecards.'
  : role === 'security_guard'
  ? '• Supporting gate pass verification, curfew monitoring, and security incident logging.'
  : role === 'fees_incharge'
  ? '• Supporting your fee audits, UPI UTR reconciliations, and receipt dispatches.'
  : role === 'chief_warden'
  ? '• Supporting institutional notices, SLA governance, contractor accountability, and hostel budgeting.'
  : '• Supporting your daily resident life, room maintenance tickets, outpass clearances, and mess feedback.'}

Ask me any technical or operational question and I will assist you!`;
  }

  // =========================================================================
  // 3. ROLE-SPECIFIC QUERIES FOR MAINTENANCE & ELECTRICAL INCHARGE
  // =========================================================================
  if (role === 'maintenance_incharge' || lower.includes('mcb') || lower.includes('geyser') || lower.includes('plumbing') || lower.includes('electric') || lower.includes('boiler') || lower.includes('water pressure')) {
    // Technical Electrical Diagnosis
    if (/electric|mcb|breaker|phase|voltage|power\s*cut|fuse|wire|generator|trip/i.test(lower)) {
      return `⚡ **Technical Electrical System Diagnostic**:

• **Primary Checkpoints for Breaker Trips**:
  1. **Phase Load Imbalance**: Verify load on Phases R, Y, and B using a digital clamp meter. Phase variance must remain within 15%.
  2. **Earth Leakage (ELCB / RCCB)**: If the 30mA residual breaker trips, isolate individual room sub-circuits to identify the culprit heating rod or immersion iron.
  3. **High-Wattage Inrush**: Residents using unauthorized blowers or kettles will trip the 6A room MCB. Reset after warning the occupant.

• **Emergency Action Checklist**:
  - Test the busbar temperature with an infrared thermometer (<65°C is safe).
  - Inspect neutral grounding resistance: must measure under 2.0 Ohms at the sub-station pit.
  - Diesel Generator (DG Set) auto-changeover switch (AMF panel) check: verify battery voltage is at 24V DC.`;
    }

    // Water & Geyser Diagnosis
    if (/water|geyser|boiler|temperature|hot\s*water|pressure|pipe|pump|tank/i.test(lower)) {
      return `🚿 **Commercial Boiler & Hot Water Diagnostic Protocol**:

• **Heating Issue Analysis**:
  - **Symptom: Lukewarm or Cold Water**:
    1. Inspect the 3kW / 6kW copper immersion heating element. If resistance reads open-circuit (infinite Ohms) on a multimeter, the element is burned out and requires replacement.
    2. Test the stem thermostat: ensure cutoff is calibrated to **52°C – 55°C**.
    3. Check sacrificial magnesium anode: replace if scaled up to prevent tank wall galvanic corrosion.
  
• **Plumbing Pressure Issue**:
  - **Symptom: Low Flow on 3rd Floor**:
    1. Clean the aerator mesh on bathroom taps.
    2. Check the rooftop booster pump pressure switch: cut-in must be at 1.8 bar, cut-out at 2.8 bar.
    3. Inspect PRV (Pressure Reducing Valve) on lower floors to balance head pressure.`;
    }

    // Drafting Repair Action Note
    if (/repair|action\s*note|resolve|ticket|fix/i.test(lower)) {
      return `🔧 **Standard Maintenance Resolution Action Note Template**:

"Replaced faulty 3kW commercial immersion heating element in Block-B 3rd floor boiler unit. Flushed sediment buildup, replaced silicone flange gasket, and tested under 2.2 bar pressure. Electrical resistance verified at 19.2 Ohms. Water temperature reached 48°C after 30 minutes of heating cycle. Tested MCB breaker, zero earth leakage observed. System certified operational."

💡 *Tip*: You can paste this directly into the complaint resolution modal in your Maintenance Portal!`;
    }

    // General maintenance duty query
    if (/duty|job|ticket|pending|what\s*should\s*i\s*do|help/i.test(lower)) {
      return `📋 **Facilities & Maintenance Operations Checklist**:

1. **Daily Priority Tasks**:
   - Check the **Complaints Tab** for any tickets approaching their **4-hour SLA deadline**.
   - Verify Block-A, B, and C morning hot water schedule temperatures (Target: 45°C - 50°C).
   - Inspect overhead water tank level sensors to ensure continuous gravity feed.
2. **Scheduled Weekly Checks**:
   - Test campus stairwell emergency lighting and exit signs.
   - Run 10-minute test idle cycle on the 125 kVA standby diesel generator.
   - Clean water filter strainers before the pump suction inlet.`;
    }
  }

  // =========================================================================
  // 4. ROLE-SPECIFIC QUERIES FOR MESS INCHARGE
  // =========================================================================
  if (role === 'mess_incharge' || lower.includes('grocery') || lower.includes('recipe') || lower.includes('cooking') || lower.includes('chef') || lower.includes('kitchen')) {
    if (/grocery|indent|quantity|skip|procure/i.test(lower)) {
      return `📦 **Kitchen Grocery Estimation (Attendance-Adjusted)**:

• **Diners Accounted For**: 220 Active Residents (adjusted for 32 meal skips recorded on app)
• **Key Procurement Requirements**:
  - Sona Masoori / Basmati Rice: 28 kg
  - 100% Whole Wheat Atta: 36 kg (~3 rotis per student)
  - Arhar (Toor) & Yellow Moong Dal: 14 kg
  - Seasonal Vegetables (Paneer, Gobi, Peas, Capsicum): 28 kg + 12 kg Potatoes
  - Fresh Dahi & Milk: 45 Litres
• **Estimated Cost**: ₹16,800
• **Savings Note**: Accounting for recorded student skips eliminated ₹3,400 in food waste today!`;
    }

    if (/diet|recipe|nutrition|menu|protein|meal\s*plan/i.test(lower)) {
      return `🥗 **High-Protein Balanced Diet Plan (Hostel Catering)**:

• **Macro Targets**: 24g - 28g protein per student per meal.
• **Menu Configuration**:
  - Grains (50%): Whole Wheat Phulkas + Steamed Rice.
  - Protein (30%): Paneer Bhurji / Rajma / Slow-simmered Yellow Moong Dal with ghee cumin tempering. Add a side of lemon-sprouted moong.
  - Fiber & Micronutrients (20%): Seasonal green salad (cucumber, tomato, carrot) with light salt.
• **Cooking Standard**: Keep cooking oil below 15ml per meal per student; maintain food service temperature above 65°C.`;
    }

    if (/complaint|apology|action\s*note|resolve/i.test(lower)) {
      return `✍️ **Kitchen Resolution Action Note Template**:

"Inspected dinner dal batch following student feedback. Found cumin-mustard tempering had been omitted during peak service by the assistant cook. A written advisory was issued to the duty team, and fresh hot tadka was prepared for subsequent servings. Roti dough resting protocol has been standardized to 15 minutes to guarantee softness. Issue resolved."`;
    }

    if (/duty|job|what\s*should\s*i\s*do|help/i.test(lower)) {
      return `🍳 **Mess Incharge Operations Checklist**:

1. **Morning Inspection (07:00)**: Taste breakfast sambar and inspect milk boiling temperature.
2. **Attendance Review (11:00)**: Check meal skips logged by students to calibrate lunch rice/dal quantities.
3. **Daily Food Quality Audit (13:00)**: Log oil freshness, temperature (>65°C), and hygiene scores in the Food Inspection tab.
4. **Democratic Menu Adoption**: Adopt leading dish options from student polls into the Weekly Menu.`;
    }
  }

  // =========================================================================
  // 5. ROLE-SPECIFIC QUERIES FOR CLEANING INCHARGE
  // =========================================================================
  if (role === 'cleaning_incharge' || lower.includes('chemical') || lower.includes('disinfect') || lower.includes('phenyl') || lower.includes('mop')) {
    if (/chemical|ratio|dilution|phenyl|bleach|soap/i.test(lower)) {
      return `🧽 **Housekeeping Chemical Dilution & Safety Ratios**:

• **Daily Floor Mopping (Phenyl / Pine Oil)**: 1:40 ratio (25ml disinfectant per 1 Litre of clean water).
• **Washroom Tiles & Toilet Bowls (Quaternary Ammonium / Acid cleaner)**: 1:10 ratio for deep stains; leave for 5 minutes before scrubbing.
• **High-Touch Disinfection (Door knobs, railings, water taps)**: 0.1% Sodium Hypochlorite or 70% Isopropyl alcohol solution.
• **Safety Rules**: Housekeeping staff must wear heavy-duty rubber gloves and eye protection when diluting concentrate.`;
    }

    if (/duty|job|roster|staff|what\s*should\s*i\s*do|help/i.test(lower)) {
      return `🧹 **Housekeeping Incharge Daily Protocol**:

1. **Staff Dispatch (08:30)**: Assign Cleaner Ramesh, Sunita, Manoj, and Rekha to their respective resident blocks.
2. **Room Cleaning Requests**: Review pending student room cleaning tickets and mark them 'In Progress'.
3. **Corridor & Washroom Inspection (12:00)**: Check that floor P-traps are filled with water to block sewer odors, and confirm trash bins are emptied.
4. **Completion Sign-Off**: Add verified action notes and mark student cleaning tickets as 'Completed'.`;
    }
  }

  // =========================================================================
  // 6. ROLE-SPECIFIC QUERIES FOR SECURITY GUARD
  // =========================================================================
  if (role === 'security_guard' || lower.includes('gate') || lower.includes('visitor') || lower.includes('curfew') || lower.includes('night\s*entry')) {
    if (/pass|outpass|code|verify/i.test(lower)) {
      return `🛡️ **Main Gate Outpass Verification Protocol**:

• **Adult Resident Outpass (Age 21+)**:
  - Student announces their 4-digit numeric code (e.g. \`HV-PASS-8841\`) or room number.
  - Verify against the Registered Student Outpasses Directory.
  - Click 'Log Departure' to record timestamp. No physical paper or QR required.
• **Curfew Hours**: Standard campus return curfew is **21:30 PM**.
• **Late Arrivals**: Log student roll number, exact return time, and notify Floor Warden if arrival exceeds 22:00 PM without prior authorization.`;
    }

    if (/visitor|guest|parent/i.test(lower)) {
      return `📋 **Campus Visitor Management Protocol**:

1. **Identity Verification**: Collect government photo ID (Aadhaar / Driving License / PAN) from visitor.
2. **Entry Log**: Record visitor name, student room number, contact number, and entry time in the security register.
3. **Location Restriction**: Visitors are strictly permitted in the Ground Floor Reception Parlor only. No visitor entry into student dorm corridors.`;
    }
  }

  // =========================================================================
  // 7. ROLE-SPECIFIC QUERIES FOR FEES INCHARGE
  // =========================================================================
  if (role === 'fees_incharge' || lower.includes('reconcil') || lower.includes('utr') || lower.includes('receipt') || lower.includes('reminder')) {
    if (/reminder|whatsapp|message/i.test(lower)) {
      return `💬 **Fee Reminder Message Template (WhatsApp / SMS)**:

"Dear [Student Name] (Room [Room Number]),
This is a gentle reminder from the Aryabhata Hostel Accounts Desk regarding your pending hostel fee balance of ₹[Amount Due] for the current semester. Please clear the dues via official UPI or at Accounts Counter 2 before [Date] to avoid late fine charges. Ignore if already paid. For queries, contact Mr. Satish Chandra (INC-FEES)."`;
    }

    if (/reconcil|utr|verify|receipt/i.test(lower)) {
      return `💳 **Fee Payment Audit & Receipt Verification Protocol**:

1. **Verify UPI Reference**: Match the 12-digit UTR code submitted by the student against the college HDFC/SBI bank statement.
2. **Digital Receipt Generation**: Click 'Verify & Issue Receipt' to assign unique receipt number (\`RCP-2026-XXXX\`).
3. **Automated Dispatch**: The system automatically emails the stamped PDF receipt to the student's registered email address.`;
    }
  }

  // =========================================================================
  // 8. ROLE-SPECIFIC QUERIES FOR CHIEF WARDEN
  // =========================================================================
  if (role === 'chief_warden' || lower.includes('circular') || lower.includes('directive') || lower.includes('penalty')) {
    if (/notice|circular|directive|announcement/i.test(lower)) {
      const topic = prompt.replace(/(draft|write|create|issue|publish|format)\s+(a\s+)?(formal\s+)?(notice|circular|announcement|directive)\s*(on|for|about|regarding)?/i, '').trim() || 'General Discipline';
      const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

      return `📢 **OFFICIAL HOSTEL CIRCULAR**
**Ref No**: ARY/RECTOR/2026/${Math.floor(100 + Math.random() * 900)}
**Date**: ${today}

**Subject: Directive Regarding ${topic.charAt(0).toUpperCase() + topic.slice(1)}**

To All Residents and Department Incharges,

This is an official administrative notice issued under the authority of the Chief Warden Office.

1. **Directive**:
   All hostel occupants and contractors are required to maintain strict adherence to institutional standards. ${topic.charAt(0).toUpperCase() + topic.slice(1)}.
2. **Monitoring & SLA Penalties**:
   Department incharges failing to enforce these standards within their 4-hour SLA window will face formal disciplinary review.
3. **Student Grievances**:
   All students may direct queries or report infractions through HostelVoice.

By Order of:
**Dr. S. Kulkarni**
Chief Warden & Rector, Aryabhata Campus Hostel`;
    }

    if (/penalty|contractor|breach/i.test(lower)) {
      return `⚖️ **Hostel SLA Penalty Protocol**:

• **Food Quality Violations**: Repeated SLA breaches on yellow dal or roti dough quality empower the Chief Warden to levy a **₹2,000 – ₹5,000 contractor deduction** on monthly catering disbursements.
• **Hot Water / Utility Neglect**: If maintenance tickets remain unresolved beyond 12 hours without emergency justification, an external technician will be hired at the contractor's expense.`;
    }
  }

  // =========================================================================
  // 9. STUDENT-SPECIFIC INQUIRIES (ONLY FOR STUDENTS)
  // =========================================================================
  if (role === 'student') {
    // Mess timings
    if (/time|timing|schedule|when/i.test(lower) && /breakfast|lunch|dinner|snack|meal|mess|food/i.test(lower)) {
      return `🍽️ **Hostel Mess Meal Timings**:

• **Breakfast**: 07:30 AM – 09:30 AM
• **Lunch**: 12:30 PM – 02:30 PM
• **Evening Snacks**: 05:00 PM – 06:00 PM
• **Dinner**: 08:00 PM – 09:30 PM

💡 **Helpful Tips**:
- The dining hall closes promptly at 09:30 PM for sanitization.
- You can mark **Meal Skips** in your Student Portal up to 2 hours before service to help our kitchen eliminate food waste!`;
    }

    // Today's menu
    if (/menu|food|what.*(today|dinner|lunch|breakfast)/i.test(lower)) {
      return `📋 **Today's Official Hostel Menu**:

• **Breakfast (07:30 - 09:30)**: Idli & Crispy Medu Vada with Coconut Chutney, Sambar, Fresh Papaya, Tea/Coffee.
• **Lunch (12:30 - 14:30)**: Steamed Basmati Rice, Yellow Moong Dal Tadka, Aloo Gobhi Matar, Fresh Phulka Rotis, Dahi, Green Salad.
• **Evening Snacks (17:00 - 18:00)**: Hot Veg Poha with roasted peanuts, Masala Chai.
• **Dinner (20:00 - 21:30)**: Shahi Paneer, Jeera Rice, Whole Wheat Rotis, Mix Veg Salad, Gulab Jamun sweet.

🗳️ *Democratic Voting*: You can vote for upcoming weekend meals in the **Mess Voting Polls** tab in your Student Portal!`;
    }

    // Outpass rules
    if (/outpass|gate\s*pass|leave|curfew|night\s*out/i.test(lower)) {
      return `🚪 **Campus Gate & Outpass Rules for Students**:

• **Evening Curfew**: **21:30 PM** (9:30 PM).
• **Adult Resident Policy (Age 21+)**: Instant 1-click independent digital pass code generation in the Student Portal (no warden physical signature required).
• **Reporting Return**: Report to Officer Bahadur Singh at the Main Gate to log your arrival.
• **Overnight Weekend Leave**: Submit at least 6 hours in advance with parent confirmation on record.`;
    }

    // How to complain
    if (/complaint|grievance|ticket|broken|dirty|leak/i.test(lower)) {
      return `⚡ **How to Raise a Complaint in HostelVoice**:

1. Go to **Student Portal** -> **Complaints** tab.
2. Click **'+ Raise New Grievance'**.
3. Select your category:
   - 🍽️ Food & Mess -> Reaches Mr. Ramesh Verma
   - 🚿 Hot Water & Geysers -> Reaches Mr. Rajesh Kumar
   - 🧹 Room Cleaning -> Reaches Mrs. Shanti Devi
   - ⚡ Electrical & Plumbing -> Reaches Mr. Rajesh Kumar
4. Enter issue details (or click **✨ AI Polish Grievance**).
5. All tickets are covered under a **4-Hour SLA Timer** that directly alerts the Chief Warden if ignored!`;
    }
  }

  // =========================================================================
  // 10. DEFAULT INTELLIGENT HELPFUL ASSISTANT (ROLE-SPECIFIC PROMPTS)
  // =========================================================================
  const roleDisplay = getRoleDisplayTitle(role);

  if (role === 'maintenance_incharge') {
    return `⚡ **Hostel Facilities & Maintenance AI Guidance**:

Regarding your query: "${prompt}"

• **Maintenance Operational Notes**:
  - Current utility status: Electrical distribution panels and geysers are monitored with 4-hour SLA enforcement.
  - For repair sign-offs, navigate to your **Maintenance Portal** -> select ticket -> click **'Complete Repair'** (or use **✨ AI Draft Repair Note**).

• **Suggested Technical Queries for You**:
  - *"Troubleshoot 3-phase MCB breaker trip in Block-B"*
  - *"Check commercial boiler temperature & immersion element"*
  - *"Draft technical repair note for pipe replacement"*
  - *"Review plumbing supplies procurement list"*`;
  }

  if (role === 'mess_incharge') {
    return `🍳 **Hostel Catering Operations AI Guidance**:

Regarding your query: "${prompt}"

• **Kitchen Operational Notes**:
  - You can update dish schedules, view student majority votes, and audit daily food inspections in the **Mess Portal**.

• **Suggested Kitchen Queries for You**:
  - *"Suggest high-protein diet recipe for dinner"*
  - *"Calculate grocery indent factoring in meal skips"*
  - *"Draft apology note for delayed food delivery"*
  - *"Oil quality & hygiene inspection score rules"*`;
  }

  if (role === 'cleaning_incharge') {
    return `🧹 **Housekeeping & Sanitation AI Guidance**:

Regarding your query: "${prompt}"

• **Housekeeping Operational Notes**:
  - Manage daily cleaning dispatch, track completed rooms, and log GPS audits in the **Cleaning Portal**.

• **Suggested Housekeeping Queries for You**:
  - *"Dilution ratio for floor phenyl and tile bleach"*
  - *"Weekly deep-cleaning checklist for washrooms"*
  - *"Draft cleaning resolution note for student room"*`;
  }

  if (role === 'security_guard') {
    return `🛡️ **Main Gate Security AI Guidance**:

Regarding your query: "${prompt}"

• **Security Checkpoint Notes**:
  - Use the **Gate Passes Directory** to verify student digital outpass codes and log arrival timestamps before 21:30 curfew.

• **Suggested Security Queries for You**:
  - *"How to verify 21+ adult resident outpass code"*
  - *"Draft security incident log for late curfew entry"*
  - *"Visitor ID proof and reception guidelines"*`;
  }

  if (role === 'fees_incharge') {
    return `💳 **Accounts & Fee Operations AI Guidance**:

Regarding your query: "${prompt}"

• **Accounts Desk Notes**:
  - Review student payment proofs, audit 12-digit UTR transaction codes, and generate official stamped receipts in the **Fees Portal**.

• **Suggested Accounts Queries for You**:
  - *"Draft polite WhatsApp fee reminder to students"*
  - *"How to reconcile UPI UTR numbers with bank"*
  - *"Format official fee receipt certificate"*`;
  }

  if (role === 'chief_warden') {
    return `👑 **Hostel Governance & Rector AI Guidance**:

Regarding your query: "${prompt}"

• **Administrative Notes**:
  - Issue official notices, sanction grocery budgets, and enforce contractor SLA breach penalties in the **Warden Portal**.

• **Suggested Administrative Queries for You**:
  - *"Draft official circular regarding silence hours after 10 PM"*
  - *"Summarize breached tickets and contractor penalties"*
  - *"Review student room allocation balance across blocks"*`;
  }

  // Student fallback
  return `💡 **Hostel Resident AI Guidance**:

Regarding your question: "${prompt}"

• **Resident Notes**:
  - You have full access to real-time grievance tracking, democratic mess voting, fee payments, and instant gate outpasses.

• **Suggested Queries for You**:
  - *"What is today's menu?"* to view breakfast, lunch, snacks, and dinner.
  - *"How do I apply for outpass?"* for step-by-step gate clearance.
  - *"Polish complaint: [brief issue]"* to format a high-priority grievance ticket.`;
}
