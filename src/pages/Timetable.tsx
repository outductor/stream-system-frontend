import { useState } from 'react';
import { useReservations } from '../hooks/useReservations';
import { format, addDays, isToday, isTomorrow, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';

export function Timetable() {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const { reservations, loading, error } = useReservations(selectedDate);

  const formatDateTime = (dateString: string) => {
    const date = parseISO(dateString);
    return format(date, 'HH:mm', { locale: ja });
  };

  const formatDateHeader = (dateString: string) => {
    const date = parseISO(dateString);
    if (isToday(date)) {
      return '今日';
    } else if (isTomorrow(date)) {
      return '明日';
    }
    return format(date, 'M月d日(E)', { locale: ja });
  };

  const groupReservationsByDate = (reservations: typeof reservations) => {
    const grouped = new Map<string, typeof reservations>();
    
    reservations.forEach(reservation => {
      const dateKey = format(parseISO(reservation.startTime), 'yyyy-MM-dd');
      if (!grouped.has(dateKey)) {
        grouped.set(dateKey, []);
      }
      grouped.get(dateKey)!.push(reservation);
    });

    return Array.from(grouped.entries()).sort(([a], [b]) => a.localeCompare(b));
  };

  if (loading) {
    return (
      <div className="timetable">
        <div className="loading">読み込み中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="timetable">
        <div className="error">エラーが発生しました: {error.message}</div>
      </div>
    );
  }

  const groupedReservations = groupReservationsByDate(reservations);
  const today = format(new Date(), 'yyyy-MM-dd');
  const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd');

  return (
    <div className="timetable">
      <h1>DJ Event 2024 タイムテーブル</h1>
      
      <div className="date-filters">
        <button 
          className={selectedDate === '' ? 'active' : ''}
          onClick={() => setSelectedDate('')}
        >
          今日・明日
        </button>
        <button 
          className={selectedDate === today ? 'active' : ''}
          onClick={() => setSelectedDate(today)}
        >
          今日のみ
        </button>
        <button 
          className={selectedDate === tomorrow ? 'active' : ''}
          onClick={() => setSelectedDate(tomorrow)}
        >
          明日のみ
        </button>
      </div>

      {groupedReservations.length === 0 ? (
        <div className="no-reservations">
          <p>予約がありません</p>
        </div>
      ) : (
        <div className="reservations-list">
          {groupedReservations.map(([date, dateReservations]) => (
            <div key={date} className="date-group">
              <h2 className="date-header">{formatDateHeader(date)}</h2>
              <div className="reservation-items">
                {dateReservations
                  .sort((a, b) => a.startTime.localeCompare(b.startTime))
                  .map(reservation => (
                    <div key={reservation.id} className="reservation-item">
                      <div className="time-slot">
                        {formatDateTime(reservation.startTime)} - {formatDateTime(reservation.endTime)}
                      </div>
                      <div className="dj-name">{reservation.djName}</div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}