import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { 
  Music4Icon, 
  VolumeXIcon, 
  Volume1Icon, 
  Volume2Icon,
  PlayIcon,
  PauseIcon,
  SkipForwardIcon
} from 'lucide-react';

interface BackgroundMusicProps {
  sessionType: 'focus' | 'shortBreak' | 'longBreak';
  isSessionActive: boolean;
  className?: string;
}

// Relaxing music tracks for breaks (using Web Audio API to generate calming melodies)
const MUSIC_TRACKS = [
  { 
    name: 'My Heart Will Go On (Relaxing Version)', 
    artist: 'Inspired by Celine Dion',
    frequencies: [262, 294, 330, 349, 392, 440, 494], // C Major scale
    pattern: [0, 2, 4, 0, 2, 4, 5, 4, 2, 0], // Simple melody pattern
    tempo: 60 // BPM
  },
  { 
    name: 'The Power of Love (Soft Piano)', 
    artist: 'Inspired by Celine Dion',
    frequencies: [220, 247, 262, 294, 330, 349, 392], // A Minor scale
    pattern: [0, 1, 2, 1, 0, 2, 3, 2, 1, 0],
    tempo: 65
  },
  { 
    name: 'Because You Loved Me (Gentle)', 
    artist: 'Inspired by Celine Dion',
    frequencies: [196, 220, 247, 262, 294, 330, 349], // G Major scale
    pattern: [0, 2, 1, 3, 2, 4, 3, 2, 1, 0],
    tempo: 70
  },
  { 
    name: 'Peaceful Waves', 
    artist: 'Nature Sounds',
    frequencies: [220, 277, 330, 415], // Ambient tones
    pattern: [0, 1, 2, 1, 0, 2, 3, 2, 1, 0],
    tempo: 40
  },
  { 
    name: 'Forest Meditation', 
    artist: 'Zen Collection',
    frequencies: [174, 285, 396, 528], // Healing frequencies
    pattern: [0, 1, 2, 3, 2, 1, 0, 1, 2, 1],
    tempo: 45
  },
  { 
    name: 'Moonlight Sonata (Soft)', 
    artist: 'Classical Relaxation',
    frequencies: [262, 277, 294, 311, 330, 349, 370], // Chromatic scale
    pattern: [0, 1, 0, 2, 1, 3, 2, 4, 3, 2],
    tempo: 50
  },
  { 
    name: 'Imagine (Peaceful Version)', 
    artist: 'Inspired by John Lennon',
    frequencies: [261, 293, 329, 349, 392, 440, 493], // C Major
    pattern: [0, 2, 4, 2, 0, 4, 5, 4, 2, 0],
    tempo: 55
  },
  { 
    name: 'Hallelujah (Soft Instrumental)', 
    artist: 'Inspired by Leonard Cohen',
    frequencies: [196, 220, 246, 261, 293, 329, 349], // G Major
    pattern: [0, 1, 2, 3, 2, 4, 3, 5, 4, 2],
    tempo: 65
  },
  { 
    name: 'All By Myself (Gentle Version)', 
    artist: 'Inspired by Celine Dion',
    frequencies: [261, 277, 293, 311, 329, 349, 370], // C Major with chromaticism
    pattern: [0, 1, 2, 1, 0, 3, 2, 4, 3, 1],
    tempo: 58
  },
  { 
    name: 'A New Day Has Come (Soft)', 
    artist: 'Inspired by Celine Dion',
    frequencies: [246, 261, 293, 329, 349, 392, 440], // F Major
    pattern: [0, 2, 1, 3, 2, 4, 3, 5, 4, 2],
    tempo: 62
  },
  { 
    name: 'Orinoco Flow (Ethereal Version)', 
    artist: 'Inspired by Enya',
    frequencies: [196, 220, 246, 261, 293, 329, 349], // G Major - flowing melody
    pattern: [0, 2, 4, 6, 4, 2, 0, 1, 3, 2],
    tempo: 48
  },
  { 
    name: 'Only Time (Ambient)', 
    artist: 'Inspired by Enya',
    frequencies: [220, 247, 261, 293, 330, 370, 415], // A Minor - contemplative
    pattern: [0, 1, 2, 1, 3, 2, 4, 3, 1, 0],
    tempo: 45
  },
  { 
    name: 'Caribbean Blue (Dreamy)', 
    artist: 'Inspired by Enya',
    frequencies: [261, 293, 329, 349, 392, 440, 494], // C Major - uplifting
    pattern: [0, 2, 4, 2, 5, 4, 6, 4, 2, 0],
    tempo: 52
  },
  { 
    name: 'May It Be (Peaceful)', 
    artist: 'Inspired by Enya',
    frequencies: [220, 246, 261, 293, 329, 349, 392], // A Minor to C Major
    pattern: [0, 1, 2, 3, 4, 5, 6, 5, 3, 1],
    tempo: 42
  },
  { 
    name: 'Anywhere Is (Mystical)', 
    artist: 'Inspired by Enya',
    frequencies: [246, 277, 311, 329, 370, 415, 466], // F Major with mystic tones
    pattern: [0, 1, 3, 2, 4, 3, 5, 4, 2, 0],
    tempo: 50
  },
  { 
    name: 'Book of Days (Serene)', 
    artist: 'Inspired by Enya',
    frequencies: [293, 329, 349, 392, 440, 494, 523], // D Major - bright and serene
    pattern: [0, 1, 2, 3, 2, 4, 3, 5, 4, 1],
    tempo: 46
  }
];

export const BackgroundMusic: React.FC<BackgroundMusicProps> = ({
  sessionType,
  isSessionActive,
  className = ""
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState([30]);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [currentNote, setCurrentNote] = useState(0);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const melodyIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize Web Audio API
  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    return () => {
      stopMusic();
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Auto-play music during break sessions
  useEffect(() => {
    if (isSessionActive && (sessionType === 'shortBreak' || sessionType === 'longBreak') && musicEnabled) {
      // Ensure audio context is ready and try to start music
      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume().then(() => {
          setTimeout(() => {
            startMusic();
          }, 500);
        }).catch(err => {
          console.log('Audio context resume failed:', err);
        });
      } else {
        setTimeout(() => {
          startMusic();
        }, 500);
      }
    } else {
      stopMusic();
    }
  }, [isSessionActive, sessionType, musicEnabled]);

  const playNote = (frequency: number, duration: number = 0.5) => {
    if (!audioContextRef.current) {
      console.error('No audio context available');
      return;
    }

    try {
      console.log(`Creating note: ${frequency}Hz, duration: ${duration}s`);
      // Create oscillator and gain nodes
      const oscillator = audioContextRef.current.createOscillator();
      const gainNode = audioContextRef.current.createGain();
      const filterNode = audioContextRef.current.createBiquadFilter();
      
      // Configure filter for warmer sound
      filterNode.type = 'lowpass';
      filterNode.frequency.setValueAtTime(800, audioContextRef.current.currentTime);
      filterNode.Q.setValueAtTime(1, audioContextRef.current.currentTime);
      
      // Configure oscillator for ethereal sound (Enya-style when applicable)
      const track = MUSIC_TRACKS[currentTrack];
      if (track.artist.includes('Enya')) {
        oscillator.type = 'sine'; // Pure, ethereal tone for Enya tracks
      } else {
        oscillator.type = 'triangle'; // Warmer for other tracks
      }
      oscillator.frequency.setValueAtTime(frequency, audioContextRef.current.currentTime);
      
      // Configure envelope (ADSR) - longer sustain for Enya tracks
      const volumeValue = (volume[0] / 100) * 0.08; // Gentle volume
      const currentTime = audioContextRef.current.currentTime;
      
      if (track.artist.includes('Enya')) {
        // Longer, more ethereal envelope for Enya tracks
        gainNode.gain.setValueAtTime(0, currentTime);
        gainNode.gain.linearRampToValueAtTime(volumeValue, currentTime + 0.2); // Slower attack
        gainNode.gain.linearRampToValueAtTime(volumeValue * 0.9, currentTime + 0.4); // Minimal decay
        gainNode.gain.setValueAtTime(volumeValue * 0.8, currentTime + duration - 0.3); // Longer sustain
        gainNode.gain.linearRampToValueAtTime(0, currentTime + duration); // Gentle release
      } else {
        // Standard envelope for other tracks
        gainNode.gain.setValueAtTime(0, currentTime);
        gainNode.gain.linearRampToValueAtTime(volumeValue, currentTime + 0.1); // Attack
        gainNode.gain.linearRampToValueAtTime(volumeValue * 0.8, currentTime + 0.2); // Decay
        gainNode.gain.setValueAtTime(volumeValue * 0.6, currentTime + duration - 0.1); // Sustain
        gainNode.gain.linearRampToValueAtTime(0, currentTime + duration); // Release
      }
      
      // Connect nodes
      oscillator.connect(filterNode);
      filterNode.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);
      
      // Start and stop
      oscillator.start(currentTime);
      oscillator.stop(currentTime + duration);
      
    } catch (error) {
      console.error('Error playing note:', error);
    }
  };

  const startMusic = () => {
    if (!audioContextRef.current || isPlaying) return;

    try {
      // Resume audio context if suspended
      if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume().then(() => {
          console.log('Audio context resumed in startMusic');
        });
      }
      
      console.log('Starting music - Audio context state:', audioContextRef.current.state);

      const track = MUSIC_TRACKS[currentTrack];
      setCurrentNote(0);
      setIsPlaying(true);
      
      // Start melody loop
      const playMelody = () => {
        if (!isPlaying || !audioContextRef.current) return;
        
        const noteIndex = track.pattern[currentNote % track.pattern.length];
        const frequency = track.frequencies[noteIndex];
        const noteDuration = (60 / track.tempo) * 1000; // Convert BPM to milliseconds
        
        console.log(`Playing note: ${frequency}Hz for ${noteDuration}ms`);
        playNote(frequency, noteDuration / 1000);
        
        setCurrentNote(prev => (prev + 1) % track.pattern.length);
        
        melodyIntervalRef.current = setTimeout(playMelody, noteDuration);
      };
      
      playMelody();
      
    } catch (error) {
      console.error('Error starting background music:', error);
    }
  };

  const stopMusic = () => {
    setIsPlaying(false);
    
    if (melodyIntervalRef.current) {
      clearTimeout(melodyIntervalRef.current);
      melodyIntervalRef.current = null;
    }
    
    if (oscillatorRef.current) {
      try {
        oscillatorRef.current.stop();
      } catch (error) {
        // Oscillator might already be stopped
      }
      oscillatorRef.current = null;
    }
    if (gainNodeRef.current) {
      gainNodeRef.current = null;
    }
  };

  const toggleMusic = async () => {
    if (isPlaying) {
      stopMusic();
    } else {
      // Ensure audio context is initialized and resumed
      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        try {
          await audioContextRef.current.resume();
          console.log('Audio context resumed successfully');
        } catch (err) {
          console.error('Failed to resume audio context:', err);
        }
      }
      startMusic();
    }
  };

  const nextTrack = () => {
    const wasPlaying = isPlaying;
    stopMusic();
    setCurrentTrack((prev) => (prev + 1) % MUSIC_TRACKS.length);
    if (wasPlaying) {
      setTimeout(startMusic, 100);
    }
  };

  const updateVolume = (newVolume: number[]) => {
    setVolume(newVolume);
    // Volume will be applied to the next notes played
  };

  const getVolumeIcon = () => {
    const vol = volume[0];
    if (vol === 0 || !musicEnabled) return VolumeXIcon;
    if (vol < 50) return Volume1Icon;
    return Volume2Icon;
  };

  const VolumeIcon = getVolumeIcon();

  // Only show music controls during break sessions
  if (sessionType === 'focus') {
    return null;
  }

  return (
    <Card className={`${className}`}>
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Music4Icon className="w-5 h-5" />
          Break Music
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className="text-sm text-slate-300 mb-1 font-medium">
            {MUSIC_TRACKS[currentTrack].name}
          </div>
          <div className="text-xs text-slate-400 mb-3">
            {MUSIC_TRACKS[currentTrack].artist}
          </div>
          <div className="flex justify-center gap-2 mb-4">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setMusicEnabled(!musicEnabled)}
              className="animate-button-hover"
            >
              <VolumeIcon className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant={isPlaying ? "secondary" : "default"}
              onClick={toggleMusic}
              disabled={!musicEnabled}
              className="animate-button-hover"
            >
              {isPlaying ? <PauseIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4" />}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={nextTrack}
              disabled={!musicEnabled}
              className="animate-button-hover"
            >
              <SkipForwardIcon className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Volume Control */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm text-slate-400">
            <span>Volume</span>
            <span>{volume[0]}%</span>
          </div>
          <Slider
            value={volume}
            onValueChange={updateVolume}
            max={100}
            step={1}
            disabled={!musicEnabled}
            className="w-full"
          />
        </div>

        {/* Music Status */}
        <div className="text-center text-sm text-slate-400">
          {musicEnabled ? (
            isPlaying ? (
              <span className="text-green-400">🎵 Music is playing</span>
            ) : (
              <span>Click play to start relaxing music</span>
            )
          ) : (
            <span>Music disabled</span>
          )}
          <div className="text-xs mt-1">
            {sessionType === 'focus' ? (
              <span className="text-blue-400">Focus mode - Music paused</span>
            ) : sessionType === 'shortBreak' || sessionType === 'longBreak' ? (
              <span className="text-green-400">Break time - Perfect for music!</span>
            ) : (
              <span className="text-slate-400">Ready for your session</span>
            )}
          </div>
        </div>

        {/* Track List */}
        <div className="space-y-1 max-h-64 overflow-y-auto">
          <div className="text-xs text-slate-400 mb-2">Available Songs ({MUSIC_TRACKS.length} tracks):</div>
          {MUSIC_TRACKS.map((track, index) => (
            <Button
              key={index}
              size="sm"
              variant={index === currentTrack ? "secondary" : "ghost"}
              onClick={() => {
                const wasPlaying = isPlaying;
                stopMusic();
                setCurrentTrack(index);
                if (wasPlaying) {
                  setTimeout(startMusic, 200);
                }
              }}
              className="w-full justify-start text-xs animate-button-hover p-2"
              disabled={!musicEnabled}
            >
              <div className="text-left w-full">
                <div className="font-medium text-white truncate text-sm">{track.name}</div>
                <div className="text-xs text-slate-400 truncate">{track.artist}</div>
                {track.artist.includes('Enya') && (
                  <div className="text-xs text-purple-400">✨ Ethereal</div>
                )}
                {track.artist.includes('Celine Dion') && (
                  <div className="text-xs text-pink-400">💖 Classic</div>
                )}
              </div>
            </Button>
          ))}
        </div>
        
        {/* Track Info */}
        {isPlaying && (
          <div className="pt-2 border-t border-slate-600">
            <div className="text-xs text-slate-400 text-center">
              ♪ Playing at {MUSIC_TRACKS[currentTrack].tempo} BPM
            </div>
            <div className="w-full bg-slate-700 rounded-full h-1 mt-2">
              <div 
                className="bg-purple-500 h-1 rounded-full transition-all duration-300"
                style={{ width: `${((currentNote % MUSIC_TRACKS[currentTrack].pattern.length) / MUSIC_TRACKS[currentTrack].pattern.length) * 100}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};