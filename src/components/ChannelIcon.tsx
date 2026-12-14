import React from 'react';
import {
  Briefcase,
  Calendar,
  Coins,
  CreditCard,
  FileText,
  Globe,
  Landmark,
  Link2,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Star,
  Wallet,
  Zap,
} from 'lucide-react';

interface ChannelIconProps {
  icon: string;
  className?: string;
}

export const ChannelIcon: React.FC<ChannelIconProps> = ({
  icon,
  className = 'w-5 h-5',
}) => {
  switch (icon) {
    case 'phone':
      return <Phone className={className} />;
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
          <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
        </svg>
      );
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M21 5L2 12.5l7 2.5L18.5 7.5 11.5 16l6.5 4.5L21 5z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
          <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 4l16 16" />
          <path d="M20 4L4 20" />
        </svg>
      );
    case 'snapchat':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3c-3 0-5 2.2-5 5.3 0 1.4.2 2.4-.7 3.1-.6.5-1.5.7-1.8 1.2-.2.4.3.9 1.1 1.2.5.2.9.6.8 1.1-.1.5-.8 1.4-2.2 1.9.8.7 2 .9 3 1.1.4.8 1.3 1.5 2.4 1.5.8 0 1.5-.4 2.4-.4s1.6.4 2.4.4c1.1 0 2-.7 2.4-1.5 1-.2 2.2-.4 3-1.1-1.4-.5-2.1-1.4-2.2-1.9-.1-.5.3-.9.8-1.1.8-.3 1.3-.8 1.1-1.2-.3-.5-1.2-.7-1.8-1.2-.9-.7-.7-1.7-.7-3.1C17 5.2 15 3 12 3z" />
        </svg>
      );
    case 'instapay':
      return <Zap className={className} />;
    case 'wallet':
      return <Wallet className={className} />;
    case 'usdt':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M8 8h8" />
          <path d="M12 8v9" />
          <path d="M7.5 12.2c0 1 2 1.8 4.5 1.8s4.5-.8 4.5-1.8" />
        </svg>
      );
    case 'credit-card':
      return <CreditCard className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'coins':
      return <Coins className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'mail':
      return <Mail className={className} />;
    case 'map-pin':
      return <MapPin className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'shopping-bag':
      return <ShoppingBag className={className} />;
    case 'calendar':
      return <Calendar className={className} />;
    case 'file-text':
      return <FileText className={className} />;
    case 'star':
      return <Star className={className} />;
    default:
      return <Link2 className={className} />;
  }
};
