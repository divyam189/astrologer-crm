import * as reportService from '../services/reportService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const CLIENT_COLUMNS = [
  { label: 'Name', accessor: (r) => r.fullName },
  { label: 'Phone', accessor: (r) => r.phone },
  { label: 'Email', accessor: (r) => r.email || 'N/A' },
  { label: 'Gender', accessor: (r) => r.gender || 'N/A' },
  { label: 'Appointments', accessor: (r) => r._count?.appointments || 0 },
  { label: 'Consultations', accessor: (r) => r._count?.consultations || 0 },
];

const APPOINTMENT_COLUMNS = [
  { label: 'Client', accessor: (r) => r.client?.fullName },
  { label: 'Astrologer', accessor: (r) => r.astrologer?.fullName },
  { label: 'Date', accessor: (r) => new Date(r.date).toLocaleDateString() },
  { label: 'Time', accessor: (r) => r.time },
  { label: 'Type', accessor: (r) => r.consultationType },
  { label: 'Status', accessor: (r) => r.status },
  { label: 'Fee', accessor: (r) => `₹${r.fee}` },
];

const CONSULTATION_COLUMNS = [
  { label: 'Client', accessor: (r) => r.client?.fullName },
  { label: 'Astrologer', accessor: (r) => r.astrologer?.fullName },
  { label: 'Date', accessor: (r) => new Date(r.createdAt).toLocaleDateString() },
  { label: 'Problems', accessor: (r) => r.problemsDiscussed || 'N/A' },
  { label: 'Follow-up', accessor: (r) => r.followUpDate ? new Date(r.followUpDate).toLocaleDateString() : 'N/A' },
];

export const getClientReport = asyncHandler(async (req, res) => {
  const data = await reportService.generateClientReport(req.query);
  const { format } = req.query;

  if (format === 'csv') {
    const csv = reportService.toCSV(data, CLIENT_COLUMNS);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=client-report.csv');
    return res.send(csv);
  }

  if (format === 'pdf') {
    const pdf = await reportService.toPDF('Client Report', data, CLIENT_COLUMNS);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=client-report.pdf');
    return res.send(pdf);
  }

  res.json({ success: true, data });
});

export const getAppointmentReport = asyncHandler(async (req, res) => {
  const data = await reportService.generateAppointmentReport(req.query);
  const { format } = req.query;

  if (format === 'csv') {
    const csv = reportService.toCSV(data, APPOINTMENT_COLUMNS);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=appointment-report.csv');
    return res.send(csv);
  }

  if (format === 'pdf') {
    const pdf = await reportService.toPDF('Appointment Report', data, APPOINTMENT_COLUMNS);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=appointment-report.pdf');
    return res.send(pdf);
  }

  res.json({ success: true, data });
});

export const getConsultationReport = asyncHandler(async (req, res) => {
  const data = await reportService.generateConsultationReport(req.query);
  const { format } = req.query;

  if (format === 'csv') {
    const csv = reportService.toCSV(data, CONSULTATION_COLUMNS);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=consultation-report.csv');
    return res.send(csv);
  }

  if (format === 'pdf') {
    const pdf = await reportService.toPDF('Consultation Report', data, CONSULTATION_COLUMNS);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=consultation-report.pdf');
    return res.send(pdf);
  }

  res.json({ success: true, data });
});
