import React from 'react';
import { ProtocolsFaqPage } from '../components/ProtocolsFaqPage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const ProtocolsPage: React.FC = () => {
  useDocumentTitle('Clinical Protocols & FAQs — Meridian Diagnostics');

  return <ProtocolsFaqPage />;
};
