import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CameraOff, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface FacialRecognitionProps {
  onSuccess: (data: { method: 'facial'; confidence: number }) => void;
  onError: (error: string) => void;
}

export const FacialRecognition: React.FC<FacialRecognitionProps> = ({
  onSuccess,
  onError
}) => {
  const [isActive, setIsActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [detectionResult, setDetectionResult] = useState<'success' | 'error' | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        }
      });
      
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setIsActive(true);
    } catch (error: any) {
      let errorMessage = 'Camera access denied. Please enable camera permissions.';
      
      if (error.name === 'NotFoundError') {
        errorMessage = 'No camera found. Please connect a camera and try again.';
      } else if (error.name === 'NotAllowedError') {
        errorMessage = 'Camera access denied. Please allow camera access in your browser settings.';
      } else if (error.name === 'NotReadableError') {
        errorMessage = 'Camera is being used by another application. Please close other apps using the camera.';
      }
      
      onError(errorMessage);
    }
  }, [onError]);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsActive(false);
    setDetectionResult(null);
  }, [stream]);

  const processFrame = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || isProcessing) return;

    setIsProcessing(true);
    
    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) throw new Error('Canvas context not available');

      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw current frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Simulate face detection processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock face detection result (in real implementation, this would use ML models)
      const mockConfidence = Math.random() > 0.3 ? 0.85 + Math.random() * 0.15 : 0.3 + Math.random() * 0.4;
      
      if (mockConfidence > 0.75) {
        setDetectionResult('success');
        setTimeout(() => {
          onSuccess({ method: 'facial', confidence: mockConfidence });
          stopCamera();
        }, 1000);
      } else {
        setDetectionResult('error');
        setTimeout(() => {
          onError('Face not detected clearly. Please ensure good lighting and look directly at the camera.');
          setDetectionResult(null);
        }, 2000);
      }
    } catch (error) {
      onError('Face detection failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, onSuccess, onError, stopCamera]);

  return (
    <Card className="p-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-white mb-2">Facial Recognition</h3>
        <p className="text-gray-400">Position your face in the camera view for attendance</p>
      </div>

      <div className="relative mb-6">
        <div className="aspect-video bg-gray-800 rounded-lg overflow-hidden relative">
          {isActive ? (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full object-cover opacity-0"
              />
              
              {/* Face detection overlay */}
              <div className="absolute inset-4 border-2 border-dashed border-purple-400/50 rounded-lg flex items-center justify-center">
                <AnimatePresence>
                  {detectionResult === 'success' && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="bg-green-500/20 backdrop-blur-sm rounded-full p-4"
                    >
                      <CheckCircle className="w-12 h-12 text-green-400" />
                    </motion.div>
                  )}
                  {detectionResult === 'error' && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="bg-red-500/20 backdrop-blur-sm rounded-full p-4"
                    >
                      <AlertCircle className="w-12 h-12 text-red-400" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Processing indicator */}
              {isProcessing && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <div className="bg-purple-600 rounded-lg px-4 py-2 flex items-center space-x-2">
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span className="text-white">Processing...</span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center">
                <CameraOff className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-500">Camera not active</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex space-x-4">
        {!isActive ? (
          <Button onClick={startCamera} className="flex-1" size="lg">
            <Camera className="w-5 h-5 mr-2" />
            Start Camera
          </Button>
        ) : (
          <>
            <Button onClick={processFrame} loading={isProcessing} className="flex-1" size="lg">
              <Camera className="w-5 h-5 mr-2" />
              Capture Attendance
            </Button>
            <Button onClick={stopCamera} variant="secondary" size="lg">
              <CameraOff className="w-5 h-5 mr-2" />
              Stop
            </Button>
          </>
        )}
      </div>
    </Card>
  );
};