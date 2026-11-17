'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Bot, 
  Sparkles, 
  X, 
  Send, 
  Copy, 
  Check, 
  RotateCcw, 
  Minimize2, 
  Maximize2,
  Settings as SettingsIcon,
  MessageSquare,
  Zap,
  HelpCircle
} from 'lucide-react';
import { AiChatMessage } from '@/types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
}

function getRoleSpecificGreeting(user: any, hostelName: string): string {
  switch (user.role) {
    case 'maintenance_incharge':
      return `⚡ Hello **Mr. ${user.name}**! I am your **Electrical & Facilities Maintenance Copilot**.\n\nI have complete awareness of **${hostelName}** utility panels, geysers, and maintenance tickets.\n\n• **Electrical Diagnosis**: 3-phase MCB trip analysis, breaker resets, load balancing\n• **Geysers & Boilers**: Immersion heating elements, water temperature calibration\n• **Repair Action Notes**: Draft concise technical resolution notes to close tickets\n• **SLA Tracking**: Resolve high-priority tickets within standard 4-hour window\n\nWhat equipment or repair task shall we address?`;

    case 'mess_incharge':
      return `🍳 Hello **Mess & Catering Head ${user.name}**! I am your **Kitchen Operations & Diet Copilot**.\n\n• **Diet Plans**: High-protein, balanced meal plans for 220 residents\n• **Grocery Estimation**: Smart quantities factoring student meal skips\n• **Food Grievances**: Courteous, professional action notes for meal feedback\n• **Food Inspections**: Hygiene standards, oil freshness, and temperature checks\n\nHow can I help with kitchen operations today?`;

    case 'cleaning_incharge':
      return `🧹 Hello **Housekeeping Incharge ${user.name}**! I am your **Sanitation & Hygiene Copilot**.\n\n• **Staff Dispatch**: Daily room cleaning assignments for your housekeeping team\n• **Chemical Dilution**: Safe mixing ratios for floor phenyl, bleach, and sanitizers\n• **Washroom Maintenance**: Floor drain unclogging and odor prevention protocols\n• **Ticket Verification**: Inspection completion notes for student room cleaning\n\nHow can I assist housekeeping management today?`;

    case 'security_guard':
      return `🛡️ Hello **Security Officer ${user.name}**! I am your **Main Gate Security Copilot**.\n\n• **Gate Clearance**: Verifying 21+ adult resident digital outpass codes\n• **Curfew Monitoring**: Logging late arrivals past 21:30 evening curfew\n• **Visitor Control**: Identity verification protocols and reception room rules\n• **Perimeter Security**: Patrol routines and 24/7 emergency dispatch\n\nWhat gate protocol or security check can I help you with?`;

    case 'fees_incharge':
      return `💳 Hello **Accounts & Fee Incharge ${user.name}**! I am your **Financial Audit & Fee Copilot**.\n\n• **Payment Reminders**: Draft polite WhatsApp & SMS reminders to students\n• **Bank Reconciliation**: Verifying 12-digit UPI UTR transaction numbers\n• **Official Receipts**: Generating digitally stamped fee certificates\n• **Concession Audits**: Criteria for reviewing student installment requests\n\nWhat fee record would you like to review?`;

    case 'chief_warden':
      return `👑 Hello **Chief Warden / Rector ${user.name}**! I am your **Hostel Governance & Oversight Copilot**.\n\n• **Official Circulars**: Draft institutional notices, decorum rules, and directives\n• **SLA Governance**: Monitor delinquent incharge queues & enforce contractor penalties\n• **Room Allocation**: Balance student bed placements across units and years\n• **Expenditure Review**: Review grocery indents and annual hostel budgets\n\nWhat administrative directive or oversight task shall we work on?`;

    case 'student':
    default:
      return `👋 Hello **${user.name}**! I am your **Student Living & Academic Copilot**.\n\n• **Complaints & Repairs**: Polish broken utility or mess tickets with 4-hr SLA\n• **Gate Passes**: Instant 21+ digital outpass clearance for errands or weekend visits\n• **Mess & Menus**: Check today's meal schedule and vote in weekend dish polls\n• **Hostel Living**: Quiet study hours (after 22:00) and roommate dispute tips\n\nWhat can I help you with in the hostel today?`;
  }
}

function getRoleSpecificPlaceholder(role: string, name: string): string {
  const firstName = name.split(' ')[0];
  switch (role) {
    case 'maintenance_incharge':
      return `Ask electrical troubleshooting, geyser diagnostics, repair notes as ${firstName}...`;
    case 'mess_incharge':
      return `Ask diet plans, grocery calculations, kitchen advice as ${firstName}...`;
    case 'cleaning_incharge':
      return `Ask cleaning schedules, chemical dilution ratios, room dispatch as ${firstName}...`;
    case 'security_guard':
      return `Ask gate pass checks, curfew rules, visitor protocol as ${firstName}...`;
    case 'fees_incharge':
      return `Ask UPI UTR verification, fee reminders, receipt drafts as ${firstName}...`;
    case 'chief_warden':
      return `Ask notice drafting, SLA penalties, room planning as ${firstName}...`;
    default:
      return `Ask room facilities, mess menu, outpasses, complaints as ${firstName}...`;
  }
}

export function AiCopilotModal({ isOpen, onClose, initialPrompt }: Props) {
  const { currentUser, hostel, complaints, rooms, openSettings, gatewayConfig } = useApp();
  
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Initialize greeting strictly tailored to current persona
  useEffect(() => {
    if (currentUser) {
      const greeting: AiChatMessage = {
        id: `greet_${currentUser.id}`,
        role: 'assistant',
        content: getRoleSpecificGreeting(currentUser, hostel.name),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([greeting]);
    }
  }, [currentUser?.id, hostel.name]);

  useEffect(() => {
    if (initialPrompt && isOpen) {
      handleSendMessage(initialPrompt);
    }
  }, [initialPrompt, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Persona-specific prompt suggestions
  const getPromptSuggestions = () => {
    switch (currentUser.role) {
      case 'student':
        return [
          '✨ Polish my complaint: AC blowing warm air in Room 304',
          '🎫 Draft outpass request for weekend family visit',
          '🥗 Explain today\'s mess meal nutrition & calories',
          '💡 Tips for study hours and roommate dispute resolution'
        ];
      case 'chief_warden':
        return [
          '📢 Draft formal circular: Strict silence hours after 10 PM',
          '⚠️ Summarize today\'s SLA breaches & contractor directives',
          '🏢 Plan student room allocations based on branch and year',
          '💰 Recommend mess budget optimization strategies'
        ];
      case 'mess_incharge':
        return [
          '🥗 Suggest high-protein 7-day budget menu for 220 students',
          '📦 Calculate grocery indent factoring in 35 student skips',
          '✍️ Draft apology & action note for delayed breakfast',
          '🔍 Guidelines for oil freshness & vegetable hygiene check'
        ];
      case 'maintenance_incharge':
        return [
          '🚿 Troubleshoot low hot water pressure in Block-B 3rd Floor',
          '🔧 Draft preventative maintenance checklist for monsoon',
          '📝 Generate vendor quotation request for 3-phase pump motor',
          '⚡ Safety checklist for room electrical circuit breakers'
        ];
      case 'cleaning_incharge':
        return [
          '🧹 Create weekly deep-clean schedule for corridors & washrooms',
          '🧽 Dilution ratios for hospital-grade floor sanitizers',
          '📋 Daily inspection score sheet for housekeeping staff',
          '🚿 Protocol for clearing choked floor drains & P-traps'
        ];
      case 'security_guard':
        return [
          '🛡️ Draft security incident log for late campus entry at 22:45',
          '📋 Protocol for recording external visitor identity cards',
          '🎫 Verify adult resident independent outpass policy rules',
          '🚗 Campus vehicle parking & speed limit enforcement notice'
        ];
      case 'fees_incharge':
        return [
          '💳 Draft polite WhatsApp fee reminder to students with balance',
          '📄 Format official fee receipt generation template',
          '⚖️ Guidelines for reviewing student fee concession requests',
          '📊 Reconcile online UPI transactions against college bank statement'
        ];
      default:
        return [
          '💡 What are the key rules of the hostel?',
          '📝 Help me draft a clear request for the warden',
          '🔍 What facilities are active today in the hostel?'
        ];
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isLoading) return;

    const userMsg: AiChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: text.trim(),
          role: currentUser.role,
          userName: currentUser.name,
          context: {
            hostelName: hostel.name,
            roomNumber: currentUser.roomNumber,
            totalComplaints: complaints.length,
            breachedComplaints: complaints.filter(c => c.isBreached).length,
            totalRooms: rooms.length
          },
          history: messages.slice(-6).map(m => ({ role: m.role, content: m.content })),
          geminiApiKey: gatewayConfig?.geminiApiKey,
          model: gatewayConfig?.aiModel || 'gemini-1.5-flash'
        })
      });

      const data = await response.json();
      const replyText = data.response || data.error || 'I could not process that request. Please try again.';

      const assistantMsg: AiChatMessage = {
        id: `ai_${Date.now()}`,
        role: 'assistant',
        content: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          id: `ai_err_${Date.now()}`,
          role: 'assistant',
          content: '⚠️ Connection notice: Using built-in intelligent engine. ' + (err?.message || ''),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const renderFormattedMessage = (content: string, msgRole: string) => {
    const lines = content.split('\n');
    return lines.map((line, lIdx) => {
      if (!line.trim()) {
        return <div key={lIdx} className="h-1.5" />;
      }

      const parts = line.split(/(\*\*.*?\*\*)/g);
      const renderedParts = parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={pIdx} className={msgRole === 'user' ? 'font-bold text-white' : 'font-bold text-gray-950'}>
              {part.slice(2, -2)}
            </strong>
          );
        }
        return part;
      });

      if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
        const textWithoutBullet = line.trim().replace(/^[•\-]\s*/, '');
        const itemParts = textWithoutBullet.split(/(\*\*.*?\*\*)/g).map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} className={msgRole === 'user' ? 'font-bold text-white' : 'font-bold text-gray-950'}>
                {part.slice(2, -2)}
              </strong>
            );
          }
          return part;
        });

        return (
          <div key={lIdx} className="flex items-start gap-1.5 pl-1 my-0.5">
            <span className={msgRole === 'user' ? 'text-purple-200 shrink-0 font-bold' : 'text-purple-600 shrink-0 font-bold'}>•</span>
            <span className="flex-1">{itemParts}</span>
          </div>
        );
      }

      return (
        <p key={lIdx} className="leading-relaxed">
          {renderedParts}
        </p>
      );
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-end sm:justify-end sm:p-6 pointer-events-none">
      {/* Backdrop for mobile */}
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-xs sm:hidden pointer-events-auto"
        onClick={onClose}
      />

      {/* Main Drawer / Modal */}
      <div 
        className={`bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-purple-200/80 flex flex-col pointer-events-auto overflow-hidden transition-all duration-200 w-full ${
          isExpanded 
            ? 'sm:w-[650px] h-[92vh] sm:h-[800px]' 
            : 'sm:w-[460px] h-[85vh] sm:h-[620px]'
        }`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-800 via-indigo-800 to-slate-900 text-white p-4 shrink-0 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/30 border border-purple-400/40 flex items-center justify-center shadow-xs">
              <Sparkles className="w-4 h-4 text-purple-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-sm text-white">HostelVoice AI Copilot</h3>
                <span className="text-[10px] bg-purple-400/20 text-purple-200 border border-purple-400/30 px-1.5 py-0.2 rounded font-mono">
                  Unrestricted
                </span>
              </div>
              <p className="text-[11px] text-purple-200/80 truncate max-w-[220px]">
                Active persona: <strong>{currentUser.name}</strong> ({currentUser.roleTitle.split(' ')[0]})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-purple-200">
            <button
              onClick={() => {
                onClose();
                openSettings();
              }}
              className="p-1.5 rounded-lg hover:bg-white/10 hover:text-white transition-colors"
              title="Configure Gemini API Key in Settings"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 rounded-lg hover:bg-white/10 hover:text-white transition-colors hidden sm:block"
              title={isExpanded ? 'Restore Size' : 'Expand Width'}
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setMessages([])}
              className="p-1.5 rounded-lg hover:bg-white/10 hover:text-white transition-colors"
              title="Clear Chat Conversation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 hover:text-white transition-colors ml-1"
              title="Close AI Assistant"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-3 py-2 bg-purple-50/70 border-b border-purple-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          <span className="text-[10px] font-bold text-purple-900 shrink-0 uppercase tracking-wider flex items-center gap-1">
            <Zap className="w-3 h-3 text-purple-600" />
            Suggested:
          </span>
          {getPromptSuggestions().map((sug, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(sug)}
              className="text-[11px] text-purple-800 bg-white hover:bg-purple-100/80 border border-purple-200 px-2.5 py-1 rounded-full whitespace-nowrap transition-all font-medium shrink-0 shadow-2xs"
            >
              {sug}
            </button>
          ))}
        </div>

        {/* Message Thread */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 overscroll-contain bg-slate-50/50">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl p-3.5 text-xs shadow-xs leading-relaxed space-y-1.5 ${
                  msg.role === 'user'
                    ? 'bg-purple-700 text-white rounded-tr-none'
                    : 'bg-white text-gray-800 border border-gray-200/80 rounded-tl-none'
                }`}
              >
                <div className="flex items-center justify-between gap-4 border-b pb-1 mb-1 opacity-75 text-[10px]">
                  <span className="font-semibold flex items-center gap-1">
                    {msg.role === 'user' ? 'You' : 'HostelVoice AI'}
                  </span>
                  <span>{msg.timestamp}</span>
                </div>

                <div className="font-sans text-xs space-y-1">
                  {renderFormattedMessage(msg.content, msg.role)}
                </div>

                {msg.role === 'assistant' && (
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => handleCopy(msg.content, msg.id)}
                      className="text-[10px] text-purple-700 hover:text-purple-900 flex items-center gap-1 bg-purple-50 hover:bg-purple-100 px-2 py-0.5 rounded transition-colors"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-700 font-semibold">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy Text</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-purple-700 bg-white p-3 rounded-2xl w-fit border border-purple-100 shadow-2xs">
              <Sparkles className="w-4 h-4 text-purple-600 animate-spin" />
              <span>HostelVoice AI is thinking and formulating response...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-white border-t border-gray-100 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-end gap-2"
          >
            <textarea
              ref={inputRef}
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder={getRoleSpecificPlaceholder(currentUser.role, currentUser.name)}
              className="flex-1 resize-none rounded-xl border border-gray-200 p-2.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder:text-gray-400"
            />
            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white p-2.5 rounded-xl transition-all shadow-md shrink-0 flex items-center justify-center"
              title="Send Prompt (Enter)"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <div className="flex items-center justify-between text-[10px] text-gray-400 px-1 pt-1.5">
            <span>Powered by Gemini & Hostel Neural Engine</span>
            <span>Shift+Enter for new line • Alt+A to toggle</span>
          </div>
        </div>
      </div>
    </div>
  );
}
