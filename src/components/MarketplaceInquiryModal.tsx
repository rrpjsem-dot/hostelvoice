'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  X, 
  MessageSquare, 
  Phone, 
  Mail, 
  Send, 
  Check, 
  Copy, 
  ExternalLink, 
  Tag, 
  User, 
  Building, 
  ShieldCheck, 
  Clock,
  AlertCircle
} from 'lucide-react';
import { MarketplaceItem, MarketplaceItemStatus } from '@/types';

interface Props {
  item: MarketplaceItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export function MarketplaceInquiryModal({ item, isOpen, onClose }: Props) {
  const { 
    currentUser, 
    marketplaceMessages, 
    sendMarketplaceMessage, 
    updateMarketplaceItemStatus 
  } = useApp();

  const [messageText, setMessageText] = useState('');
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [sentToast, setSentToast] = useState(false);

  if (!isOpen || !item) return null;

  const isSeller = currentUser.id === item.sellerId || 
                   currentUser.name.toLowerCase() === item.sellerName.toLowerCase();

  const itemMessages = marketplaceMessages.filter(m => m.itemId === item.id);
  const sellerPhone = item.sellerPhone || '+91 98451 44556';
  const cleanPhone = sellerPhone.replace(/[^0-9]/g, '');

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    sendMarketplaceMessage(
      item.id,
      item.title,
      item.sellerId,
      item.sellerName,
      messageText.trim()
    );

    setMessageText('');
    setSentToast(true);
    setTimeout(() => setSentToast(false), 3000);
  };

  const handleCopyPhone = () => {
    navigator.clipboard?.writeText(sellerPhone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const currentStatus: MarketplaceItemStatus = (item.status as MarketplaceItemStatus) || 'available';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-5 border border-slate-100 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                {item.category}
              </span>
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                currentStatus === 'available' ? 'bg-emerald-100 text-emerald-800' :
                currentStatus === 'reserved' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
              }`}>
                {currentStatus.toUpperCase()}
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-1">{item.title}</h3>
            <p className="text-xs text-blue-600 font-bold font-mono">₹{item.price.toLocaleString('en-IN')}</p>
          </div>

          <button 
            type="button" 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Item Details Card */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs text-slate-600">
          <p className="leading-relaxed">{item.description}</p>
          <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-500">
            <span>Condition: <strong className="text-slate-700">{item.condition || 'Gently Used'}</strong></span>
            <span>•</span>
            <span>Seller Room: <strong className="text-slate-700">{item.sellerRoom || item.roomNumber || 'Room 101'}</strong></span>
          </div>
        </div>

        {/* Seller Status Controls (Visible only to the Seller) */}
        {isSeller ? (
          <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-xl space-y-2">
            <span className="text-xs font-bold text-amber-900 block">
              Manage Your Listing Status:
            </span>
            <div className="flex items-center gap-2">
              {(['available', 'reserved', 'sold'] as const).map(st => (
                <button
                  key={st}
                  type="button"
                  onClick={() => updateMarketplaceItemStatus(item.id, st)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-lg capitalize transition ${
                    currentStatus === st
                      ? 'bg-amber-600 text-white shadow-2xs'
                      : 'bg-white hover:bg-amber-100/60 text-amber-800 border border-amber-200'
                  }`}
                >
                  {st === 'available' ? '✓ Mark Available' : st === 'reserved' ? '⏳ Mark Reserved' : '🔒 Mark Sold'}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-amber-700">
              Marking an item as reserved or sold notifies prospective student buyers.
            </p>
          </div>
        ) : (
          /* Buyer Seller Card & Direct Quick-Action Links */
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-500 font-medium">Resident Seller</span>
                <h5 className="text-xs font-bold text-slate-900">{item.sellerName}</h5>
                <span className="text-[11px] text-slate-500">
                  {item.sellerRoom || item.roomNumber || 'Room 101'} (Block-A)
                </span>
              </div>

              {/* Direct Quick-Action Buttons */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {/* WhatsApp Link */}
                <a
                  href={`https://wa.me/${cleanPhone.length === 10 ? '91' + cleanPhone : cleanPhone}?text=Hi%20${encodeURIComponent(item.sellerName)},%20I%20am%20interested%20in%20your%20listing%20"${encodeURIComponent(item.title)}"%20on%20Campus%20Marketplace.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-lg shadow-2xs transition"
                >
                  <ExternalLink className="w-3 h-3" />
                  WhatsApp
                </a>

                {/* Copy Phone */}
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1.5 rounded-lg transition"
                >
                  {copiedPhone ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  {copiedPhone ? 'Copied!' : 'Copy Phone'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* In-App Real-Time Message Thread */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
            In-App Inquiry Messages ({itemMessages.length})
          </h4>

          {/* Messages Container */}
          <div className="p-3 bg-slate-50/70 border border-slate-200 rounded-xl space-y-2.5 max-h-44 overflow-y-auto">
            {itemMessages.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4 italic">
                No inquiries sent yet. Send the first message to the seller below!
              </p>
            ) : (
              itemMessages.map(msg => {
                const isMe = msg.senderId === currentUser.id;

                return (
                  <div 
                    key={msg.id} 
                    className={`p-2.5 rounded-xl text-xs space-y-0.5 max-w-[85%] ${
                      isMe 
                        ? 'bg-blue-600 text-white ml-auto' 
                        : 'bg-white border border-slate-200 text-slate-800 mr-auto'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] opacity-80">
                      <span className="font-semibold">{msg.senderName} ({msg.senderRoom.split(' ')[0]})</span>
                      <span>{msg.sentAt}</span>
                    </div>
                    <p className="text-xs leading-relaxed">{msg.message}</p>
                  </div>
                );
              })
            )}
          </div>

          {/* Feedback toast */}
          {sentToast && (
            <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center gap-1.5 font-semibold">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Inquiry delivered to {item.sellerName}!</span>
            </div>
          )}

          {/* Message Input Box */}
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              required
              placeholder={
                currentStatus !== 'available'
                  ? `This item is marked as ${currentStatus}.`
                  : `Message ${item.sellerName} about this item...`
              }
              value={messageText}
              onChange={e => setMessageText(e.target.value)}
              className="flex-1 text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={!messageText.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-2xs shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
