import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Navbar } from '../components/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import {
  Award,
  Download,
  CheckCircle2,
  QrCode,
  Trophy,
  Calendar,
  FileText,
  ExternalLink,
  Plus,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const downloadCertificate = (cert) => {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 850;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1200, 850);

  // Border
  ctx.strokeStyle = '#4f46e5';
  ctx.lineWidth = 8;
  ctx.strokeRect(30, 30, 1140, 790);

  // Inner border
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.strokeRect(50, 50, 1100, 750);

  // Header decoration
  ctx.fillStyle = '#4f46e5';
  ctx.beginPath();
  ctx.arc(600, 120, 50, 0, Math.PI * 2);
  ctx.fill();

  // Award icon (simplified)
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('★', 600, 135);

  // Title
  ctx.fillStyle = '#4f46e5';
  ctx.font = 'bold 48px Georgia';
  ctx.fillText('CERTIFICATE', 600, 220);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '24px Georgia';
  ctx.fillText('OF COMPLETION', 600, 260);

  // Recipient
  ctx.fillStyle = '#94a3b8';
  ctx.font = '20px Arial';
  ctx.fillText('This is to certify that', 600, 330);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px Georgia';
  ctx.fillText(cert.user_name || 'Student Name', 600, 390);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '20px Arial';
  ctx.fillText('has successfully completed the course', 600, 450);

  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 32px Georgia';
  ctx.fillText(cert.course_name || 'AI Smart Classroom Course', 600, 510);

  // Scores
  ctx.fillStyle = '#64748b';
  ctx.font = '18px Arial';
  ctx.fillText(`Academic Score: ${Math.round(cert.academic_score || 0)}%  |  Coding Score: ${Math.round(cert.coding_score || 0)}  |  Rank: #${cert.overall_rank || '-'}`, 600, 580);

  // Date
  ctx.fillStyle = '#94a3b8';
  ctx.font = '18px Arial';
  ctx.fillText(`Issued on: ${new Date(cert.issued_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, 600, 650);

  // Verification
  ctx.fillStyle = '#4f46e5';
  ctx.font = '14px monospace';
  ctx.fillText(`Verification ID: ${cert.verification_code}`, 600, 720);

  // Footer
  ctx.fillStyle = '#475569';
  ctx.font = '16px Arial';
  ctx.fillText('AI Smart Classroom', 600, 780);

  // Download
  const link = document.createElement('a');
  link.download = `certificate-${cert.verification_code}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  toast.success('Certificate downloaded!');
};

export default function Certificates() {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      const response = await axios.get(`${API}/certificates`, { withCredentials: true });
      setCertificates(response.data);
    } catch (error) {
      console.error('Error fetching certificates:', error);
      toast.error('Failed to load certificates');
    } finally {
      setLoading(false);
    }
  };

  const generateCertificate = async () => {
    setGenerating(true);
    try {
      const response = await axios.post(
        `${API}/certificates/generate`,
        { course_name: 'AI Smart Classroom Course' },
        { withCredentials: true }
      );
      setCertificates(prev => [response.data, ...prev]);
      toast.success('Certificate generated!');
    } catch (error) {
      console.error('Error generating certificate:', error);
      toast.error('Failed to generate certificate');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="certificates-page">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2">
              <Award className="w-8 h-8 text-primary" />
              Certificates
            </h1>
            <p className="text-muted-foreground">Your achievements and certifications</p>
          </div>
          <Button onClick={generateCertificate} disabled={generating} data-testid="generate-cert-btn">
            {generating ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Plus className="w-4 h-4 mr-2" />
            )}
            Generate Certificate
          </Button>
        </div>

        {/* Certificates Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.length > 0 ? certificates.map((cert, i) => (
            <Card
              key={cert.certificate_id}
              className="card-hover animate-fade-in overflow-hidden"
              style={{ animationDelay: `${i * 0.1}s` }}
              data-testid={`cert-card-${i}`}
            >
              {/* Certificate Preview */}
              <div className="relative bg-gradient-to-br from-primary/20 via-primary/10 to-secondary/20 p-6 border-b">
                <div className="absolute top-4 right-4">
                  <QrCode className="w-12 h-12 text-muted-foreground/30" />
                </div>
                <div className="flex items-center justify-center mb-4">
                  <div className="p-3 rounded-full bg-white dark:bg-slate-900 shadow-lg">
                    <Award className="w-8 h-8 text-primary" />
                  </div>
                </div>
                <h3 className="text-center font-bold text-lg">Certificate of Completion</h3>
                <p className="text-center text-sm text-muted-foreground mt-1">{cert.course_name}</p>
              </div>

              <CardContent className="p-4 space-y-4">
                <div className="text-center">
                  <p className="font-semibold text-lg">{cert.user_name}</p>
                  <p className="text-sm text-muted-foreground">has successfully completed the course</p>
                </div>

                <Separator />

                <div className="grid grid-cols-3 gap-2 text-center text-sm">
                  <div>
                    <p className="font-bold text-primary">{Math.round(cert.academic_score)}%</p>
                    <p className="text-xs text-muted-foreground">Academic</p>
                  </div>
                  <div>
                    <p className="font-bold text-secondary">{Math.round(cert.coding_score)}</p>
                    <p className="text-xs text-muted-foreground">Coding</p>
                  </div>
                  <div>
                    <p className="font-bold">#{cert.overall_rank}</p>
                    <p className="text-xs text-muted-foreground">Rank</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(cert.issued_at).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-green-500" />
                    Verified
                  </span>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" asChild>
                    <a
                      href={`${API}/certificates/verify/${cert.verification_code}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="w-3 h-3 mr-1" />
                      Verify
                    </a>
                  </Button>
                  <Button size="sm" className="flex-1" onClick={() => downloadCertificate(cert)} data-testid={`download-cert-${i}`}>
                    <Download className="w-3 h-3 mr-1" />
                    Download
                  </Button>
                </div>

                <p className="text-xs text-center text-muted-foreground">
                  ID: {cert.verification_code}
                </p>
              </CardContent>
            </Card>
          )) : (
            <div className="col-span-full text-center py-12">
              <Award className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-lg font-medium text-muted-foreground">No certificates yet</p>
              <p className="text-sm text-muted-foreground mb-4">
                Complete courses and quizzes to earn certificates
              </p>
              <Button onClick={generateCertificate} disabled={generating}>
                Generate Your First Certificate
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
