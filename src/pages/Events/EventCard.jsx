import React from "react";

export default function EventCard({ event, onClick }) {
  return (
    <div
      onClick={onClick}
      className="group cursor-pointer bg-[#0b1b34]/85 backdrop-blur-md rounded-xl overflow-hidden border border-[#1de9b6]/20 hover:border-[#1de9b6] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_25px_#1de9b650]"
    >
      <div className="relative h-56 overflow-hidden bg-gradient-to-br from-blue-950 via-[#0b1b34] to-cyan-950 flex items-center justify-center">
        {event.image ? (
          <img
            src={event.image}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="px-6 text-center">
            <p className="text-xs font-mono tracking-[0.35em] text-cyan-300/70 uppercase">
              BDACC // {event.category}
            </p>
            <p className="mt-2 text-lg font-bold text-white/90 line-clamp-2">
              {event.title}
            </p>
          </div>
        )}

        <span className="absolute top-3 right-3 bg-[#1de9b6] text-black text-xs font-bold px-3 py-1 rounded-full">
          {event.category.toUpperCase()}
        </span>
      </div>

      <div className="p-5 text-white flex flex-col gap-2">
        <h3 className="text-lg font-semibold text-[#6fffe9]">{event.title}</h3>

        <div className="text-sm text-gray-300 flex flex-col gap-1">
          <p>Date: {event.date}</p>
          <p>Time: {event.time}</p>
          <p>Venue: {event.venue}</p>
        </div>

        <div className="text-sm text-gray-400 max-h-20 overflow-y-auto pr-1 hide-scrollbar">
          {event.shortDescription}
        </div>
      </div>
    </div>
  );
}
