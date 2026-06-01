import { useState, useEffect } from 'react';

const CountdownTimer = ({ endTime, onEnd }) => {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  function calculateTimeLeft() {
    const difference = new Date(endTime) - new Date();
    
    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, ended: true };
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / (1000 * 60)) % 60),
      seconds: Math.floor((difference / 1000) % 60),
      ended: false,
    };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      setTimeLeft(newTimeLeft);
      
      if (newTimeLeft.ended && onEnd) {
        onEnd();
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime]);

  if (timeLeft.ended) {
    return (
      <div className="text-red-500 font-semibold">
        Auction Ended
      </div>
    );
  }

  const isEndingSoon = timeLeft.days === 0 && timeLeft.hours < 1;

  return (
    <div className={`flex space-x-2 ${isEndingSoon ? 'text-red-500 animate-pulse' : 'text-gray-700'}`}>
      {timeLeft.days > 0 && (
        <div className="text-center">
          <div className="bg-gray-100 rounded-lg px-3 py-2 min-w-[50px]">
            <span className="text-xl font-bold">{timeLeft.days}</span>
          </div>
          <span className="text-xs text-gray-500">Days</span>
        </div>
      )}
      <div className="text-center">
        <div className="bg-gray-100 rounded-lg px-3 py-2 min-w-[50px]">
          <span className="text-xl font-bold">{String(timeLeft.hours).padStart(2, '0')}</span>
        </div>
        <span className="text-xs text-gray-500">Hours</span>
      </div>
      <div className="text-center">
        <div className="bg-gray-100 rounded-lg px-3 py-2 min-w-[50px]">
          <span className="text-xl font-bold">{String(timeLeft.minutes).padStart(2, '0')}</span>
        </div>
        <span className="text-xs text-gray-500">Mins</span>
      </div>
      <div className="text-center">
        <div className="bg-gray-100 rounded-lg px-3 py-2 min-w-[50px]">
          <span className="text-xl font-bold">{String(timeLeft.seconds).padStart(2, '0')}</span>
        </div>
        <span className="text-xs text-gray-500">Secs</span>
      </div>
    </div>
  );
};

export default CountdownTimer;
