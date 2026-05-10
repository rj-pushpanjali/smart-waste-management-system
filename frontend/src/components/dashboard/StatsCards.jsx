const StatsCards = ({ stats }) => {
  return (
    <div className="stats">
      <div className="stat-card total">
        <h4>Total Bins</h4>
        <p>{stats.total ?? 0}</p>
      </div>

      <div className="stat-card full">
        <h4>Full</h4>
        <p>{stats.full ?? 0}</p>
      </div>

      <div className="stat-card half">
        <h4>Half</h4>
        <p>{stats.half ?? 0}</p>
      </div>

      <div className="stat-card empty">
        <h4>Empty</h4>
        <p>{stats.empty ?? 0}</p>
      </div>
    </div>
  );
};

export default StatsCards;