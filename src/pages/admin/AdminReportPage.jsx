import React from 'react';
import { MonthlyReportView } from '../../components/MonthlyReportView.jsx';
import { useApp } from '../../context/AppContext.jsx';

export function AdminReportPage() {
  const { db } = useApp();
  return <MonthlyReportView complaints={db.complaints} />;
}
