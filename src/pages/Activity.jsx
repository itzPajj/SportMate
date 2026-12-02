function Activity({ activities }) {
  function formatDate(date) {
    if (!date) return "-";

    return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <section className="activity-page">
      <div className="activity-heading">
        <div>
          <span className="activity-kicker">SPORTMATE COMMUNITY</span>
          <h1>My Activity</h1>
          <p>Atur kegiatan olahraga bersama temanmu.</p>
        </div>
      </div>

      <div className="activity-content">
        <div className="activity-section-heading">
          <h2>Upcoming Activities</h2>
          <span>{activities.length} Activity</span>
        </div>

        {activities.length > 0 ? (
          <div className="activity-list">
            {activities.map((activity) => (
              <article className="activity-card" key={activity.id}>
                <div className="activity-card-top">
                  <span className="activity-sport">{activity.sport}</span>
                  <span className="activity-status">
                    {activity.status || "Upcoming"}
                  </span>
                </div>

                <h3>{activity.sport} Together</h3>

                {activity.description && (
                  <p className="activity-description">{activity.description}</p>
                )}

                <div className="activity-details">
                  <div>
                    <span>📅</span>
                    {formatDate(activity.date)}
                  </div>

                  <div>
                    <span>🕒</span>
                    {activity.time}
                  </div>

                  <div>
                    <span>📍</span>
                    {activity.place}
                  </div>
                </div>

                <div className="activity-participants">
                  <span>👥</span>
                  <strong>
                    {activity.participants?.length || 0} Participants
                  </strong>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="activity-empty">
            <div className="activity-empty-icon">📅</div>
            <h3>Belum Ada Activity</h3>
            <p>
              Yuk, ajak temanmu olahraga bersama! Activity yang kamu buat akan
              muncul di sini.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default Activity;
