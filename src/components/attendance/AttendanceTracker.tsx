import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  Smartphone,
  Camera,
  QrCode 
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { FacialRecognition } from './FacialRecognition';
import { QRCodeScanner } from './QRCodeScanner';
import { useGeolocation } from '../../hooks/useGeolocation';
import { supabase } from '../../lib/supabase';
import { toast } from 'react-hot-toast';

interface AttendanceTrackerProps {
  sessionId?: string;
  sessionLocation?: { lat: number; lng: number };
  sessionRadius?: number;
}

type AttendanceMethod = 'facial' | 'qr' | 'manual';

export const AttendanceTracker: React.FC<AttendanceTrackerProps> = ({
  sessionId = 'default-session',
  sessionLocation = { lat: 37.7749, lng: -122.4194 },
  sessionRadius = 100
}) => {
  const [selectedMethod, setSelectedMethod] = useState<AttendanceMethod | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attendanceMarked, setAttendanceMarked] = useState(false);
  const { getCurrentPosition, isWithinGeofence } = useGeolocation();

  const markAttendance = useCallback(async (
    method: AttendanceMethod,
    additionalData?: any
  ) => {
    setIsSubmitting(true);
    
    try {
      // Get current location for verification
      const userLocation = await getCurrentPosition();
      
      // Check if user is within geofence
      const locationVerified = isWithinGeofence(
        userLocation.lat,
        userLocation.lng,
        sessionLocation.lat,
        sessionLocation.lng,
        sessionRadius
      );

      if (!locationVerified) {
        toast.error('You must be within the class location to mark attendance.');
        return;
      }

      // Simulate attendance submission
      const attendanceData = {
        session_id: sessionId,
        method,
        location_verified: locationVerified,
        coordinates: userLocation,
        check_in_time: new Date().toISOString(),
        status: 'present',
        ...additionalData
      };

      // In real implementation, this would submit to Supabase
      console.log('Submitting attendance:', attendanceData);
      
      // Mock successful submission
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setAttendanceMarked(true);
      toast.success('Attendance marked successfully!');
      
    } catch (error: any) {
      toast.error(error.message || 'Failed to mark attendance. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [getCurrentPosition, isWithinGeofence, sessionLocation, sessionRadius, sessionId]);

  const handleFacialSuccess = (data: { method: 'facial'; confidence: number }) => {
    markAttendance('facial', { confidence: data.confidence });
  };

  const handleQRSuccess = (data: { method: 'qr'; sessionId: string }) => {
    markAttendance('qr', { scanned_session: data.sessionId });
  };

  const handleError = (error: string) => {
    toast.error(error);
    setSelectedMethod(null);
  };

  const handleManualAttendance = () => {
    markAttendance('manual');
  };

  if (attendanceMarked) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto"
      >
        <Card className="p-8 text-center">
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            Attendance Marked!
          </h3>
          <p className="text-gray-400 mb-6">
            Your attendance has been successfully recorded for this session.
          </p>
          <div className="text-sm text-gray-500">
            <div className="flex items-center justify-center space-x-2 mb-2">
              <Clock className="w-4 h-4" />
              <span>{new Date().toLocaleTimeString()}</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <MapPin className="w-4 h-4" />
              <span>Location verified</span>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {!selectedMethod ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">
                Mark Your Attendance
              </h2>
              <p className="text-gray-400">
                Choose your preferred method to record attendance
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <button
                  onClick={() => setSelectedMethod('facial')}
                  className="w-full p-6 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-600/50 rounded-lg transition-all duration-200"
                >
                  <Camera className="w-12 h-12 text-purple-400 mx-auto mb-4" />
                  <h3 className="font-semibold text-white mb-2">Facial Recognition</h3>
                  <p className="text-sm text-gray-400">Quick and secure</p>
                </button>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <button
                  onClick={() => setSelectedMethod('qr')}
                  className="w-full p-6 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-600/50 rounded-lg transition-all duration-200"
                >
                  <QrCode className="w-12 h-12 text-blue-400 mx-auto mb-4" />
                  <h3 className="font-semibold text-white mb-2">QR Code</h3>
                  <p className="text-sm text-gray-400">Scan instructor's code</p>
                </button>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <button
                  onClick={handleManualAttendance}
                  disabled={isSubmitting}
                  className="w-full p-6 bg-green-600/20 hover:bg-green-600/30 border border-green-600/50 rounded-lg transition-all duration-200 disabled:opacity-50"
                >
                  <Smartphone className="w-12 h-12 text-green-400 mx-auto mb-4" />
                  <h3 className="font-semibold text-white mb-2">Manual Check-in</h3>
                  <p className="text-sm text-gray-400">Simple tap to mark</p>
                </button>
              </motion.div>
            </div>
          </Card>
        </motion.div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedMethod}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            {selectedMethod === 'facial' && (
              <FacialRecognition
                onSuccess={handleFacialSuccess}
                onError={handleError}
              />
            )}
            {selectedMethod === 'qr' && (
              <QRCodeScanner
                onSuccess={handleQRSuccess}
                onError={handleError}
              />
            )}
            
            <div className="mt-4 text-center">
              <Button
                onClick={() => setSelectedMethod(null)}
                variant="outline"
              >
                Back to Methods
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};