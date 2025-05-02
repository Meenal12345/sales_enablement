import { useState, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Mic, Play, Pause, Upload } from "lucide-react";
import { Visit } from "@shared/schema";

interface LeadAudioRecorderProps {
  visits: Visit[];
  isLoading: boolean;
}

export function LeadAudioRecorder({ visits, isLoading }: LeadAudioRecorderProps) {
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // Get the latest visit with audio
  const latestAudioVisit = visits && visits.length > 0 
    ? visits.filter(visit => visit.audioNote).sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )[0]
    : null;
  
  // Start recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);
        
        // Clean up the stream tracks
        stream.getTracks().forEach(track => track.stop());
      };
      
      // Start recording
      mediaRecorder.start();
      setIsRecording(true);
      
      // Start timer
      setRecordingTime(0);
      timerRef.current = window.setInterval(() => {
        setRecordingTime(prevTime => prevTime + 1);
      }, 1000);
      
    } catch (error) {
      console.error('Error starting recording:', error);
      toast({
        title: "Recording Failed",
        description: "Unable to access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };
  
  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      // Stop timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      
      toast({
        title: "Recording Completed",
        description: `Audio note recorded (${formatTime(recordingTime)}).`,
      });
    }
  };
  
  // Format time (seconds) to MM:SS
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  
  // Toggle playback of recorded audio
  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(error => {
          console.error('Error playing audio:', error);
          toast({
            title: "Playback Failed",
            description: "Unable to play the audio. Please try again.",
            variant: "destructive",
          });
        });
      }
      setIsPlaying(!isPlaying);
    }
  };
  
  // Handle audio playback events
  const handleAudioEnded = () => {
    setIsPlaying(false);
  };
  
  // Handle upload
  const handleUpload = () => {
    // In a real application, you would upload the audio file to a server
    toast({
      title: "Upload Functionality",
      description: "In a production app, this would upload the audio to a server.",
    });
  };
  
  return (
    <div className="mb-6">
      <h4 className="text-sm font-semibold text-slate-700 mb-3">Visit Notes</h4>
      
      {/* Recording Controls */}
      <div className="mb-3">
        <div className="flex items-center space-x-2 mb-2">
          <Button
            size="icon"
            className={isRecording ? "bg-red-500 hover:bg-red-600" : "bg-primary"}
            onClick={isRecording ? stopRecording : startRecording}
          >
            <Mic className="h-4 w-4" />
          </Button>
          <span className="text-sm text-slate-600">
            {isRecording 
              ? `Recording... ${formatTime(recordingTime)}` 
              : "Record Audio Note"}
          </span>
          
          {audioURL && !isRecording && (
            <Button
              variant="outline"
              size="icon"
              className="ml-auto"
              onClick={handleUpload}
            >
              <Upload className="h-4 w-4" />
            </Button>
          )}
        </div>
        
        {/* Recorded Audio Player */}
        {audioURL && (
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-sm text-slate-600">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium">New Audio Note</span>
              <span className="text-xs text-slate-500">{formatTime(recordingTime)}</span>
            </div>
            <div className="flex items-center">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 p-1 bg-white border border-slate-300 rounded-md mr-2"
                onClick={togglePlayback}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <div className="h-2 bg-slate-200 rounded-full flex-1 relative">
                <div 
                  className="absolute h-2 bg-primary rounded-full" 
                  style={{ width: "0%" }} 
                />
              </div>
              <span className="text-xs ml-2">{formatTime(recordingTime)}</span>
            </div>
            <audio 
              ref={audioRef} 
              src={audioURL} 
              onEnded={handleAudioEnded}
              className="hidden" 
            />
          </div>
        )}
      </div>
      
      {/* Previous Audio Notes */}
      {isLoading ? (
        <div className="flex justify-center py-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
        </div>
      ) : latestAudioVisit ? (
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-sm text-slate-600">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium">Previous Audio Note</span>
            <span className="text-xs text-slate-500">
              {new Date(latestAudioVisit.createdAt).toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 p-1 bg-white border border-slate-300 rounded-md mr-2"
            >
              <Play className="h-4 w-4" />
            </Button>
            <div className="h-2 bg-slate-200 rounded-full flex-1 relative">
              <div 
                className="absolute h-2 bg-primary rounded-full" 
                style={{ width: "35%" }} 
              />
            </div>
            <span className="text-xs ml-2">1:45</span>
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-500">No previous audio notes</p>
      )}
    </div>
  );
}

export default LeadAudioRecorder;
