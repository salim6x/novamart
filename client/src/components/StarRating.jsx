import { FaStar, FaRegStar, FaStarHalfAlt } from "react-icons/fa";

const StarRating = ({ rating = 0, count, size = 14 }) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (rating >= i) stars.push(<FaStar key={i} size={size} className="text-marigold" />);
    else if (rating >= i - 0.5) stars.push(<FaStarHalfAlt key={i} size={size} className="text-marigold" />);
    else stars.push(<FaRegStar key={i} size={size} className="text-ink-200" />);
  }
  return (
    <div className="flex items-center gap-1">
      <div className="flex">{stars}</div>
      {typeof count === "number" && <span className="text-xs text-ink-400">({count})</span>}
    </div>
  );
};

export default StarRating;
