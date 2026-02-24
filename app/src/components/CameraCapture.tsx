import { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Camera, 
  X, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  Sparkles
} from 'lucide-react';
import { analyzePhoto, verifyPhotoQuality } from '@/services/aiAnalysis';
import type { AIAnalysisResult } from '@/types';
import { toast } from 'sonner';

interface CameraCaptureProps {
  onCapture: (imageBase64: string, analysis: AIAnalysisResult) => void;
  onCancel: () => void;
  komponen: string;
  kriteria: string;
  /** Nama alat yang dipilih (untuk validasi AI: foto harus menampilkan alat ini) */
  toolName?: string;
}

export function CameraCapture({ onCapture, onCancel, komponen, kriteria, toolName }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Start camera
  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment', // Prefer back camera
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      });
      
      streamRef.current = mediaStream;
      setStream(mediaStream);
      setCameraError(null);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error('Camera error:', err);
      setCameraError('Tidak dapat mengakses kamera. Pastikan izin kamera diberikan.');
      toast.error('Gagal mengakses kamera');
    }
  }, []);

  // Stop camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setStream(null);
    }
  }, []);

  // Capture photo
  const capturePhoto = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert to base64 with compression
    const imageBase64 = canvas.toDataURL('image/jpeg', 0.8);
    
    // Verify photo quality first
    const quality = await verifyPhotoQuality(imageBase64);
    
    if (!quality.isClear) {
      toast.warning(quality.message);
      return;
    }

    setCapturedImage(imageBase64);
    stopCamera();

    // Analyze with AI (dengan toolName untuk validasi jenis alat + kondisi)
    setIsAnalyzing(true);
    try {
      const result = await analyzePhoto(imageBase64, komponen, kriteria, toolName);
      setAnalysis(result);
      
      if (result.isValid) {
        toast.success(result.message);
      } else {
        toast.warning(result.message);
      }
    } catch (error) {
      toast.error('Gagal menganalisis foto');
    } finally {
      setIsAnalyzing(false);
    }
  }, [komponen, kriteria, toolName, stopCamera]);

  // Retake photo
  const retakePhoto = useCallback(() => {
    setCapturedImage(null);
    setAnalysis(null);
    startCamera();
  }, [startCamera]);

  // Confirm and save
  const confirmPhoto = useCallback(() => {
    if (capturedImage && analysis) {
      onCapture(capturedImage, analysis);
    }
  }, [capturedImage, analysis, onCapture]);

  // Start camera sekali saat modal dibuka, stop saat ditutup
  useEffect(() => {
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
        setStream(null);
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg bg-white">
        <CardContent className="p-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-lg">Ambil Foto</h3>
              <p className="text-sm text-slate-500">{komponen}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Camera Error */}
          {cameraError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <div className="flex items-center gap-2 text-red-600">
                <AlertCircle className="w-5 h-5" />
                <p className="text-sm">{cameraError}</p>
              </div>
              <Button 
                variant="outline" 
                className="mt-3 w-full"
                onClick={startCamera}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Coba Lagi
              </Button>
            </div>
          )}

          {/* Camera Preview */}
          {!capturedImage && !cameraError && (
            <div className="space-y-4">
              <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                
                {/* Overlay guide */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-3/4 h-3/4 border-2 border-white/50 rounded-lg">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-white" />
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-white" />
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-white" />
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-white" />
                  </div>
                </div>

                {/* Instructions */}
                <div className="absolute bottom-4 left-4 right-4 text-center">
                  <p className="text-white text-sm bg-black/50 px-3 py-1 rounded-full inline-block">
                    Posisikan {komponen} di dalam kotak
                  </p>
                </div>
              </div>

              <Button 
                className="w-full h-14 text-lg bg-blue-600 hover:bg-blue-700"
                onClick={capturePhoto}
                disabled={!stream}
              >
                <Camera className="w-6 h-6 mr-2" />
                Ambil Foto
              </Button>
            </div>
          )}

          {/* Captured Photo Preview */}
          {capturedImage && (
            <div className="space-y-4">
              <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                <img 
                  src={capturedImage} 
                  alt="Captured" 
                  className="w-full h-full object-contain"
                />
              </div>

              {/* AI Analysis Result */}
              {isAnalyzing ? (
                <div className="bg-slate-50 border rounded-lg p-4">
                  <div className="flex items-center justify-center gap-3">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-500" />
                      <span className="text-sm">AI sedang menganalisis foto...</span>
                    </div>
                  </div>
                </div>
              ) : analysis ? (
                <div className={`border rounded-lg p-4 ${
                  analysis.isValid ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'
                }`}>
                  <div className="flex items-start gap-3">
                    {analysis.isValid ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${
                        analysis.isValid ? 'text-green-800' : 'text-amber-800'
                      }`}>
                        {analysis.isValid ? 'Foto Valid ✓' : 'Perlu Perhatian'}
                      </p>
                      <p className="text-sm mt-1 text-slate-700">{analysis.message}</p>
                      {analysis.description && (
                        <p className="text-xs mt-1 text-slate-600">
                          <span className="font-medium">Yang terlihat:</span> {analysis.description}
                        </p>
                      )}
                      {analysis.toolMatch === false && analysis.toolMatchReason && (
                        <p className="text-xs mt-1 text-amber-700 bg-amber-100 px-2 py-1 rounded">
                          <span className="font-medium">Alat tidak sesuai:</span> {analysis.toolMatchReason}
                        </p>
                      )}
                      {analysis.conditionValid === false && analysis.conditionReason && (
                        <p className="text-xs mt-1 text-amber-700 bg-amber-100 px-2 py-1 rounded">
                          <span className="font-medium">Kondisi:</span> {analysis.conditionReason}
                        </p>
                      )}
                      {analysis.detectedObjects?.length ? (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {analysis.detectedObjects.slice(0, 4).map((obj, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {obj}
                            </Badge>
                          ))}
                        </div>
                      ) : null}
                      <p className="text-xs text-slate-500 mt-2">
                        Confidence: {analysis.confidence.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Actions */}
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={retakePhoto}
                  disabled={isAnalyzing}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Ulangi
                </Button>
                <Button 
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  onClick={confirmPhoto}
                  disabled={isAnalyzing || !analysis}
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Gunakan
                </Button>
              </div>
            </div>
          )}

          {/* Hidden canvas for capture */}
          <canvas ref={canvasRef} className="hidden" />
        </CardContent>
      </Card>
    </div>
  );
}
