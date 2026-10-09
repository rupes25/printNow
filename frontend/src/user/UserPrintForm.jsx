import UserPrintDetails from "../components/UserPrintDetails";
import Navbar from "../components/Navbar";
import "../css/userCSS/UserPrintForm.css";

const UserPrintForm = () => {
  return (
    <div className="user-print-form-page">

      <Navbar />

      <main className="print-form-main">

        {/* TOP INTRO */}
        <section className="print-form-intro">

          <div className="intro-content">

            <span className="intro-label">
              FINAL STEP
            </span>

            <h1>
              Ready to
              <span> print?</span>
            </h1>

            <p>
              Add your document details, upload your files and send the
              request to your selected printing shop.
            </p>

            <div className="intro-quotes">
              <div className="quote-item">
                <span>✦</span>
                <p>“Good documents deserve a good print.”</p>
              </div>

              <div className="quote-item">
                <span>✦</span>
                <p>“Upload once. Print without the hassle.”</p>
              </div>
            </div>

          </div>

          {/* DECORATIVE PRINT DESIGN */}
          <div className="print-visual">

            <div className="visual-circle"></div>

            <div className="visual-paper paper-back">
              <span>DOCUMENT</span>
            </div>

            <div className="visual-paper paper-front">
              <div className="paper-line"></div>
              <div className="paper-line short"></div>
              <div className="paper-line"></div>
              <div className="paper-line medium"></div>

              <strong>
                PRINT
              </strong>

              <small>
                NOW
              </small>
            </div>

          </div>

        </section>

        {/* FORM */}
        <section className="print-form-section">

          <div className="form-section-heading">
            <div>
              <span>PRINT REQUEST</span>
              <h2>Send your document</h2>
            </div>

            <div className="step-indicator">
              <span>STEP</span>
              <strong>03</strong>
              <small>/ 03</small>
            </div>
          </div>

          <UserPrintDetails />

        </section>

        {/* BOTTOM INFO */}
        <section className="print-form-footer">

          <div className="footer-item">
            <span>01</span>
            <div>
              <strong>Upload</strong>
              <p>Select your document files.</p>
            </div>
          </div>

          <div className="footer-item">
            <span>02</span>
            <div>
              <strong>Submit</strong>
              <p>Send the request to the shop.</p>
            </div>
          </div>

          <div className="footer-item">
            <span>03</span>
            <div>
              <strong>Print</strong>
              <p>Wait for shop approval.</p>
            </div>
          </div>

        </section>

      </main>

    </div>
  );
};

export default UserPrintForm;