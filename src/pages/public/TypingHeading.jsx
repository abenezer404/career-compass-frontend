import { useState, useEffect } from 'react';

export default function TypingHeading() {
  const fullText = "On Recruitment as Marketing";
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showCursor, setShowCursor] = useState(true);
  const [isTyping, setIsTyping] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopCount, setLoopCount] = useState(0);

  // Typing speed
  const typingSpeed = 80;
  const deletingSpeed = 50;
  const pauseBeforeDelete = 1000; // 2 seconds
  const pauseBeforeRestart = 100; // 1 second

  // Color mapping for specific words
  const getWordColor = (word) => {
    if (word === 'Recruitment') return 'text-blue-500';
    return 'text-blue-900';
  };

  useEffect(() => {
    let timeout;

    if (isTyping && !isDeleting) {
      // Typing phase
      if (currentIndex < fullText.length) {
        timeout = setTimeout(() => {
          setDisplayText(fullText.slice(0, currentIndex + 1));
          setCurrentIndex(prev => prev + 1);
        }, typingSpeed);
      } else {
        // Finished typing, pause then start deleting
        timeout = setTimeout(() => {
          setIsDeleting(true);
        }, pauseBeforeDelete);
      }
    } else if (isDeleting) {
      // Deleting phase
      if (currentIndex > 0) {
        timeout = setTimeout(() => {
          setDisplayText(fullText.slice(0, currentIndex - 1));
          setCurrentIndex(prev => prev - 1);
        }, deletingSpeed);
      } else {
        // Finished deleting, pause then restart
        setIsDeleting(false);
        setLoopCount(prev => prev + 1);
        
        timeout = setTimeout(() => {
          // Start typing again
          setCurrentIndex(0);
        }, pauseBeforeRestart);
      }
    }

    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [currentIndex, isTyping, isDeleting, fullText, typingSpeed, deletingSpeed]);

  // Blinking cursor effect
  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 500);
    
    return () => clearInterval(cursorInterval);
  }, []);

  // Split text into words with their colors
  const renderColoredText = () => {
    if (!displayText) return null;
    
    const words = displayText.split(' ');
    
    return words.map((word, index) => {
      const isLastWord = index === words.length - 1;
      const colorClass = getWordColor(word);
      
      return (
        <span key={`${word}-${index}-${loopCount}`}>
          <span className={colorClass}>{word}</span>
          {isLastWord && (
            <span className="inline-block w-0.5 h-8 bg-blue-500 ml-0.5 animate-pulse"></span>
          )}
          {!isLastWord && ' '}
        </span>
      );
    });
  };

  return (
    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
      {renderColoredText()}
    </h1>
  );
};
