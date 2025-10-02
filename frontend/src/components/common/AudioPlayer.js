import React, { useState, useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { EnhancedButton } from './AdventureComponents';

// Define the component function separately
const AudioPlayerComponent = ({ src, title = "Audio Player" }, ref) => { // Removed customControls prop
  const internalAudioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [progress, setProgress] = useState(0);

  // Expose internal audio element and duration via forwarded ref
  useImperativeHandle(ref, () => ({
    audioEl: internalAudioRef.current,
    get duration() {
      return internalAudioRef.current ? internalAudioRef.current.duration : 0;
    }
  }));

  useEffect(() => {
    const audio = internalAudioRef.current; // Use internalAudioRef
    if (audio) {
      const setAudioData = () => {
        setDuration(audio.duration);
        setCurrentTime(audio.currentTime);
      };

      const setAudioTime = () => {
        setCurrentTime(audio.currentTime);
        setProgress((audio.currentTime / audio.duration) * 100);
      };

      audio.addEventListener('loadeddata', setAudioData);
      audio.addEventListener('timeupdate', setAudioTime);
      audio.addEventListener('ended', () => setIsPlaying(false));

      return () => {
        audio.removeEventListener('loadeddata', setAudioData);
        audio.removeEventListener('timeupdate', setAudioTime);
        audio.removeEventListener('ended', () => setIsPlaying(false));
      };
    }
  }, []);

  useEffect(() => {
    // Update duration if src changes and audio is loaded
    const audio = internalAudioRef.current; // Use internalAudioRef
    if (audio && audio.readyState > 0) { // readyState > 0 means metadata is loaded
        setDuration(audio.duration);
    }
     // Reset progress and current time when src changes
    setTimeout(() => {
      setCurrentTime(0);
      setProgress(0);
      setIsPlaying(false); // Optionally stop playback when src changes
    }, 0);
  }, [src]);


  const togglePlayPause = () => {
    const audio = internalAudioRef.current; // Use internalAudioRef
    if (audio) {
      if (isPlaying) {
        audio.pause();
      } else {
        audio.play().catch(error => console.error("Error playing audio:", error));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const formatTime = (timeSeconds) => {
    const minutes = Math.floor(timeSeconds / 60);
    const seconds = Math.floor(timeSeconds % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handleProgressClick = (e) => {
    const progressBar = e.currentTarget; // The div acting as the progress bar container
    const clickPositionInPixels = e.nativeEvent.offsetX; // Click position relative to the element
    const progressBarWidthInPixels = progressBar.offsetWidth; // Total width of the progress bar
    const clickPositionAsPercentage = clickPositionInPixels / progressBarWidthInPixels;

    const audio = internalAudioRef.current; // Use internalAudioRef
    if (audio && duration > 0) {
      audio.currentTime = clickPositionAsPercentage * duration;
    }
  };


  return (
    <div className="audio-player">
      <audio ref={internalAudioRef} src={process.env.PUBLIC_URL + src} preload="metadata"></audio> {/* Use internalAudioRef */}
      <div className="audio-player-header">
        {/* <span className="material-icons-round">headphones</span> */}
        <h5 className="audio-player-title">{title}</h5> {/* Use title prop */}
      </div>
      <div className="audio-controls">
        {/* customControls rendering logic removed */}
        <Button
          variant="icon"
          icon={isPlaying ? 'pause' : 'play_arrow'}
          onClick={togglePlayPause}
          title={isPlaying ? 'Pause' : 'Play'}
          aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
           // style removed to allow external styling via SolvingPuzzleView.js
           className="play-button-override play-pause-button" // Added play-pause-button for easier targeting
        />
        <div className="time-display current-time">{formatTime(currentTime)}</div>
        <div className="progress-bar-container" onClick={handleProgressClick}>
          <div className="progress-bar" style={{ width: `${progress}%` }}></div>
        </div>
        <div className="time-display duration">{formatTime(duration)}</div>
      </div>
    </div>
  );
};

// Wrap the component function with forwardRef
const AudioPlayer = forwardRef(AudioPlayerComponent);

export default AudioPlayer;
