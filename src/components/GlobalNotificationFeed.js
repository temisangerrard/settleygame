import React, { useEffect, useState } from 'react';

// Mock function to simulate global game notifications
const getGlobalNotifications = () => {
  return [
    { id: 1, message: 'Player 1 bought Park Avenue for $1,400,000' },
    { id: 2, message: 'Player 2 referred a new player and earned $100,000' },
    { id: 3, message: 'Player 3 paid $50,000 rent for landing on Broadway' },
    // More notifications
  ];
};

export default function GlobalNotificationFeed() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Fetch notifications (could be from an API or WebSocket in a real scenario)
    const fetchedNotifications = getGlobalNotifications();
    setNotifications(fetchedNotifications);
  }, []);

  return (
    <div className="global-feed bg-white p-4 rounded shadow-lg">
      <h3 className="text-xl font-bold mb-2">Global Notification Feed</h3>
      <ul>
        {notifications.map((notification) => (
          <li key={notification.id} className="mb-2">
            {notification.message}
          </li>
        ))}
      </ul>
    </div>
  );
}
