
function SportMateLogo() {
  return (
    <div className="sportmate-logo">
      <img
        src={`${import.meta.env.BASE_URL}images/LogoSportMate.png`}
        alt="SportMate"
        className="sportmate-logo-image"
      />
    </div>
  );
}

export default SportMateLogo;
