const { useState, useEffect, useRef } = React;

// --- Pages ---

const DoctorsList = ({ limit, onNavigate }) => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/doctors')
      .then(res => res.json())
      .then(data => {
        setDoctors(limit ? data.slice(0, limit) : data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch doctors", err);
        setLoading(false);
      });
  }, [limit]);

  if (loading) return <div style={{ textAlign: 'center', padding: '2rem' }}><i className="fa-solid fa-spinner fa-spin"></i> Loading specialists...</div>;

  return (
    <div className="doctor-grid">
      {doctors.map(doc => (
        <div key={doc.id} className="card doctor-card">
          <div className={`status-indicator status-${doc.status}`}>
            <span className="status-dot"></span>
            {doc.status}
          </div>
          <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{doc.name}</h3>
          <div style={{ color: 'var(--primary-color)', fontWeight: 600, fontSize: '0.9rem' }}>{doc.specialty}</div>
          <div className="doctor-hospital">
            <i className="fa-solid fa-hospital"></i> {doc.hospital}
          </div>
          <button className="btn btn-outline" style={{ marginTop: '1rem', padding: '0.5rem', fontSize: '0.9rem' }} onClick={() => alert("Simulation: Connecting to " + doc.name)}>
            <i className="fa-solid fa-comment-medical"></i> Consult Now
          </button>
        </div>
      ))}
    </div>
  );
};

const Home = ({ onNavigate }) => (
  <div className="animate-in">
    <div className="hero">
      <div className="hero-icon">
        <i className="fa-solid fa-brain"></i>
      </div>
      <h1>Intelligent Epilepsy Monitoring</h1>
      <p>
        NeuroGuard uses advanced Facial AI to detect early seizure indicators, 
        providing real-time alerts and life-saving emergency support.
      </p>
      <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
        <button className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.2rem' }} onClick={() => onNavigate('live')}>
          <i className="fa-solid fa-camera"></i> Start Detection
        </button>
        <button className="btn btn-outline" style={{ padding: '1rem 2.5rem', fontSize: '1.2rem' }} onClick={() => onNavigate('about')}>
          Learn More
        </button>
      </div>

      <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <button className="btn btn-outline" style={{ padding: '0.5rem 1.5rem', opacity: 0.8 }} onClick={() => onNavigate('login')}>
          Returning User? Login
        </button>
        <button className="btn btn-outline" style={{ padding: '0.5rem 1.5rem', opacity: 0.8 }} onClick={() => onNavigate('signup')}>
          New here? Sign Up
        </button>
      </div>

      <div className="feature-grid">
        <div className="feature-card">
          <i className="fa-solid fa-face-viewfinder"></i>
          <h3>Facial Behavior AI</h3>
          <p>Real-time analysis of eye blinks, facial stiffness, and micro-expressions using state-of-the-art computer vision.</p>
        </div>
        <div className="feature-card">
          <i className="fa-brands fa-telegram"></i>
          <h3>Emergency Bot</h3>
          <p>Automatic 100% risk alerts sent to guardians and ambulance services with live GPS location tracking.</p>
        </div>
      </div>
    </div>

    <div style={{ marginTop: '4rem', textAlign: 'center' }}>
      <h2 style={{ marginBottom: '2rem' }}>Why NeuroGuard?</h2>
      <div className="dashboard-grid">
        <div className="card" style={{ textAlign: 'left' }}>
          <h3><i className="fa-solid fa-shield-halved" style={{ color: 'var(--primary-color)' }}></i> Prevention First</h3>
          <p>Our system focuses on pre-seizure indicators, giving caregivers a critical window of time to provide support before a seizure peaks.</p>
        </div>
        <div className="card" style={{ textAlign: 'left' }}>
          <h3><i className="fa-solid fa-hospital-user" style={{ color: 'var(--primary-color)' }}></i> Integrated Care</h3>
          <p>Connect directly with local hospitals and ambulance services in Kerala, ensuring rapid response when seconds matter most.</p>
        </div>
      </div>
    </div>

    {/* Featured Doctors Section */}
    <div style={{ marginTop: '4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ margin: 0 }}>Available Specialists</h2>
        <button className="btn btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }} onClick={() => onNavigate('hospitals')}>
          View All Specialists <i className="fa-solid fa-arrow-right"></i>
        </button>
      </div>
      <DoctorsList limit={3} onNavigate={onNavigate} />
    </div>

  </div>
);


const About = () => (
  <div className="card">
    <h2 className="card-title"><i className="fa-solid fa-book-medical"></i> About Seizures & Pre-Indicators</h2>
    <p>Epilepsy is a central nervous system disorder in which brain activity becomes abnormal, causing seizures or periods of unusual behavior, sensations, and sometimes loss of awareness.</p>

    <h3>Early Warning Signs (Auras / Pre-seizure)</h3>
    <ul>
      <li><strong>Visual Changes:</strong> Staring blankly, rapid blinking.</li>
      <li><strong>Emotional Changes:</strong> Sudden fear, anxiety, or stress without an obvious cause.</li>
      <li><strong>Physical Cues:</strong> Lip smacking, chewing motions, jaw tension, or sudden freezing/lack of movement.</li>
    </ul>
    <p style={{ marginTop: '1rem' }}>
      Our AI system analyzes the webcam feed to detect these micro-expressions and behavioral anomalies, combining them into a real-time risk score.
    </p>
  </div>
);

const Hospitals = () => {
  const [selectedDistrict, setSelectedDistrict] = useState("Thrissur");
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/doctors')
      .then(res => res.json())
      .then(data => setDoctors(data))
      .catch(err => console.error("Error loading doctors in hospitals view", err));
  }, []);

  const allHospitals = [
    // Thrissur
    { name: "Amala Institute of Medical Sciences", dist: "Amala Hospital Rd, Thrissur", phone: "+91 487 2304000", img: "./amala%20hos.png", district: "Thrissur" },
    { name: "Government Medical College", dist: "MG Kavu, Thrissur", phone: "+91 487 2200310", img: "./govt.jpg", district: "Thrissur" },
    { name: "Jubilee Mission Medical College", dist: "Nellikunnu, Thrissur", phone: "+91 487 2464346", img: "./jubilee_mission.jpg", district: "Thrissur" },
    { name: "Mother Hospital", dist: "Olari, Thrissur", phone: "+91 487 2434100", img: "./mother.webp", district: "Thrissur" },
    { name: "Elite Mission Hospital", dist: "Koorkenchery, Thrissur", phone: "+91 487 2436100", img: "./elite.webp", district: "Thrissur" },
    { name: "Daya General Hospital", dist: "Viyyur-Peringavu Rd, Thrissur", phone: "+91 487 2475100", img: "./daya.webp", district: "Thrissur" },
    { name: "Aswini Hospital Limited", dist: "Karunakaran Nambiar Rd, Thrissur", phone: "+91 487 6612345", img: "./aswini.webp", district: "Thrissur" },
    { name: "Thrissur District Co‑Op Hospital", dist: "Shornur Road, Thrissur", phone: "+91 487 2335550", img: "./thicop.webp", district: "Thrissur" },
    { name: "CIMAR – The Women’s Hospital", dist: "Kanimangalam, Thrissur", phone: "+91 487 2224555", img: "./cimar-thrissur.png", district: "Thrissur" },
    // Ernakulam
    { name: "Aster Medcity", dist: "Cheranallur, Ernakulam", phone: "+91 484 6699999", img: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=400&h=250", district: "Ernakulam" },
    { name: "Amrita Hospital", dist: "Edappally, Ernakulam", phone: "+91 484 2851234", img: "https://images.unsplash.com/photo-1512678080530-7760d81faba3?auto=format&fit=crop&q=80&w=400&h=250", district: "Ernakulam" },
    { name: "Lourdes Hospital", dist: "Pachalam, Ernakulam", phone: "+91 484 4123456", img: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&q=80&w=400&h=250", district: "Ernakulam" },
    // Thiruvananthapuram
    { name: "KIMS Healthcare Management Ltd", dist: "Anayara, Thiruvananthapuram", phone: "+91 471 2956789", img: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&q=80&w=400&h=250", district: "Thiruvananthapuram" },
    { name: "Government Medical College Hospital", dist: "Medical College PO, Thiruvananthapuram", phone: "+91 471 2528300", img: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=400&h=250", district: "Thiruvananthapuram" },
    { name: "Sree Chitra Tirunal Institute for Medical Sciences", dist: "Medical College Campus, Thiruvananthapuram", phone: "+91 471 2524100", img: "https://images.unsplash.com/photo-1512678080530-7760d81faba3?auto=format&fit=crop&q=80&w=400&h=250", district: "Thiruvananthapuram" },
    { name: "Ananthapuri Hospitals and Research Institute", dist: "Chacka, Thiruvananthapuram", phone: "+91 471 2506565", img: "https://images.unsplash.com/photo-1638202993928-7267aad84c31?auto=format&fit=crop&q=80&w=400&h=250", district: "Thiruvananthapuram" },
    { name: "PRS Hospital", dist: "Killipalam, Thiruvananthapuram", phone: "+91 471 2344444", img: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&q=80&w=400&h=250", district: "Thiruvananthapuram" },
    // Kozhikode
    { name: "Aster MIMS Hospital", dist: "Govindapuram, Kozhikode", phone: "+91 495 2488000", img: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=400&h=250", district: "Kozhikode" },
    { name: "Baby Memorial Hospital", dist: "Arayidathupalam, Kozhikode", phone: "+91 495 2723272", img: "https://images.unsplash.com/photo-1638202993928-7267aad84c31?auto=format&fit=crop&q=80&w=400&h=250", district: "Kozhikode" },
    { name: "Government Medical College", dist: "Medical College PO, Kozhikode", phone: "+91 495 2350212", img: "https://images.unsplash.com/photo-1512678080530-7760d81faba3?auto=format&fit=crop&q=80&w=400&h=250", district: "Kozhikode" },
    { name: "Meitra Hospital", dist: "Karaparamba, Kozhikode", phone: "+91 495 7123456", img: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&q=80&w=400&h=250", district: "Kozhikode" },
    { name: "Starcare Hospital", dist: "Thondayad Bypass, Kozhikode", phone: "+91 495 2489000", img: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&q=80&w=400&h=250", district: "Kozhikode" },
    // Kollam
    { name: "Travancore Medicity", dist: "Mylapore, Kollam", phone: "+91 474 2721111", img: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=400&h=250", district: "Kollam" },
    { name: "Azeezia Medical College Hospital", dist: "Meeyannoor, Kollam", phone: "+91 474 2722200", img: "https://images.unsplash.com/photo-1512678080530-7760d81faba3?auto=format&fit=crop&q=80&w=400&h=250", district: "Kollam" },
    { name: "Nair's Hospital", dist: "Kilikolloor, Kollam", phone: "+91 474 2712211", img: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&q=80&w=400&h=250", district: "Kollam" },
    { name: "Meditrina Hospital", dist: "Ayathil, Kollam", phone: "+91 474 2721111", img: "https://images.unsplash.com/photo-1638202993928-7267aad84c31?auto=format&fit=crop&q=80&w=400&h=250", district: "Kollam" },
    { name: "District Hospital Kollam", dist: "Kollam Civil Station, Kollam", phone: "+91 474 2795133", img: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=400&h=250", district: "Kollam" },
    // Kottayam
    { name: "Government Medical College", dist: "Gandhinagar, Kottayam", phone: "+91 481 2598356", img: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&q=80&w=400&h=250", district: "Kottayam" },
    { name: "Caritas Hospital", dist: "Thellakom, Kottayam", phone: "+91 481 2790025", img: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=400&h=250", district: "Kottayam" },
    { name: "Matha Hospital", dist: "Thellakom, Kottayam", phone: "+91 481 2790700", img: "https://images.unsplash.com/photo-1638202993928-7267aad84c31?auto=format&fit=crop&q=80&w=400&h=250", district: "Kottayam" },
    { name: "Mandiram Hospital", dist: "Manganam, Kottayam", phone: "+91 481 2577000", img: "https://images.unsplash.com/photo-1512678080530-7760d81faba3?auto=format&fit=crop&q=80&w=400&h=250", district: "Kottayam" },
    { name: "KIMS Hospital Kottayam", dist: "Kudamaloor, Kottayam", phone: "+91 481 2931000", img: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&q=80&w=400&h=250", district: "Kottayam" }
  ];

  const mapUrls = {
    "Thrissur": "https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d125556.88417978!2d76.1306359190145!3d10.536737574768393!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1shospitals%20in%20thrissur!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus",
    "Ernakulam": "https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d201389.5447664366!2d76.18524673898144!3d9.9826804560751!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1shospitals%20in%20ernakulam!5e0!3m2!1sen!2sus!4v1700000000001!5m2!1sen!2sus",
    "Thiruvananthapuram": "https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d252445.62688970034!2d76.77258380598822!3d8.500037895011707!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1shospitals%20in%20thiruvananthapuram!5e0!3m2!1sen!2sus!4v1700000000002!5m2!1sen!2sus",
    "Kozhikode": "https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d125208.62340366919!2d75.714243615291!3d11.255956972018865!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1shospitals%20in%20kozhikode!5e0!3m2!1sen!2sus!4v1700000000003!5m2!1sen!2sus",
    "Kollam": "https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d126135.25304381014!2d76.54176465492268!3d8.88796695!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1shospitals%20in%20kollam!5e0!3m2!1sen!2sus!4v1700000000004!5m2!1sen!2sus",
    "Kottayam": "https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d126046.22026858223!2d76.45266453950468!3d9.589885141065961!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1shospitals%20in%20kottayam!5e0!3m2!1sen!2sus!4v1700000000005!5m2!1sen!2sus"
  };

  const districts = [...new Set(allHospitals.map(h => h.district))];
  const displayedHospitals = allHospitals.filter(h => h.district === selectedDistrict);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h2 style={{ margin: 0, color: 'var(--primary-color)' }}>
          <i className="fa-solid fa-hospital"></i> Network Hospitals in {selectedDistrict}
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label htmlFor="district-select" style={{ fontWeight: 'bold' }}>District:</label>
          <select
            id="district-select"
            className="form-control"
            style={{ width: 'auto', display: 'inline-block' }}
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
          >
            {districts.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Google Maps Embed */}
      <div className="card" style={{ padding: '0', overflow: 'hidden', marginBottom: '2rem' }}>
        <iframe
          src={mapUrls[selectedDistrict] || mapUrls["Thrissur"]}
          width="100%"
          height="350"
          style={{ border: 0, display: 'block' }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade">
        </iframe>
      </div>

      <div className="hospital-grid">
        {displayedHospitals.map((h, i) => {
          const hospitalDoctors = doctors.filter(doc => doc.hospital === h.name);
          return (
            <div key={i} className="card hospital-card-wide">
              <div className="hospital-info-col">
                <img src={h.img} alt={h.name} />
                <h3>{h.name}</h3>
                <p className="text-light"><i className="fa-solid fa-location-dot"></i> {h.dist}</p>
                <p className="text-light"><i className="fa-solid fa-phone"></i> {h.phone}</p>
                <button className="btn btn-outline" style={{ width: '100%', marginTop: 'auto' }}>
                  <i className="fa-solid fa-phone-volume"></i> Call Helpdesk
                </button>
              </div>
              
              <div className="hospital-doctors-col">
                <div className="doctors-col-header">
                  <i className="fa-solid fa-user-doctor"></i> Specialist Neurologists
                </div>
                {hospitalDoctors.length > 0 ? (
                  <div className="hospital-doctors-list">
                    {hospitalDoctors.map(doc => (
                      <div key={doc.id} className="mini-doctor-item">
                        <div className="mini-doctor-details">
                          <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{doc.name}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--primary-color)', fontWeight: 500 }}>{doc.specialty}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginTop: '2px' }}>
                            <i className="fa-solid fa-phone" style={{ fontSize: '0.7rem' }}></i> {doc.phone}
                          </div>
                        </div>
                        <div className="mini-doctor-actions">
                          <div className={`status-label status-${doc.status}`}>
                            <span className="status-dot-mini"></span>
                            {doc.status === 'online' ? 'Available' : 'Busy'}
                          </div>
                          <button 
                            className="btn btn-primary btn-sm" 
                            style={{ padding: '4px 12px', fontSize: '0.75rem', width: '100%' }}
                            onClick={() => alert(`Initiating secure consultation with ${doc.name}...`)}
                          >
                            Consult
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="no-doctors-msg">
                    No individual specialists listed. Contact helpdesk for details.
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  )
};

const AmbulanceBooking = () => {
  const nearbyAmbulances = [
    { name: "Jubilee Mission Ambulance", location: "East Fort, Thrissur", phone: "+91 487 2432200", status: "Available" },
    { name: "Amala Institute Emergency", location: "Amala Nagar, Thrissur", phone: "+91 487 2304000", status: "Available" },
    { name: "Mother Hospital Dispatch", location: "Olari, Thrissur", phone: "+91 487 2434100", status: "Busy" },
    { name: "Daya Hospital Rescue", location: "Peringavu, Thrissur", phone: "+91 487 2475100", status: "Available" },
    { name: "Medical College EMS", location: "MG Kavu, Thrissur", phone: "+91 487 2200310", status: "Available" },
    { name: "West Fort Hi-Tech Ambulance", location: "West Fort, Thrissur", phone: "+91 487 2382100", status: "Available" }
  ];

  return (
    <div className="animate-in">
      <div className="dashboard-grid">
        {/* Booking Form Card */}
        <div className="card">
          <h2 className="card-title"><i className="fa-solid fa-truck-medical"></i> Automated Rescue Dispatch</h2>
          <p className="text-light">Fill this form for **instant priority dispatch** from our nearest affiliated hospital care unit.</p>
          
          <div className="form-group">
            <label className="form-label">Patient Name</label>
            <input type="text" className="form-control" placeholder="Full name of the patient" />
          </div>
          <div className="form-group">
            <label className="form-label">Emergency Nature</label>
            <select className="form-control">
              <option>Active Seizure (Tonic-Clonic)</option>
              <option>Post-Seizure Unresponsiveness</option>
              <option>Injury from Fall</option>
              <option>Breathing Difficulties</option>
              <option>Other / Not Sure</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Pickup Location</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input type="text" className="form-control" placeholder="Street, Landmark or Area" />
              <button className="btn btn-outline" title="Pin GPS"><i className="fa-solid fa-location-crosshairs"></i></button>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Witness Contact Number</label>
            <input type="tel" className="form-control" placeholder="+91-XXXXX-XXXXX" />
          </div>
          <button className="btn btn-danger" style={{ width: '100%', fontSize: '1.2rem', padding: '1rem', marginTop: '1rem' }}>
            <i className="fa-solid fa-truck-fast"></i> REQUEST AMBULANCE NOW
          </button>
        </div>

        {/* Nearby Services List */}
        <div className="card">
          <h2 className="card-title" style={{ color: 'var(--primary-color)' }}>
            <i className="fa-solid fa-map-location-dot"></i> Thrissur City Services
          </h2>
          <p className="text-light" style={{ fontSize: '0.85rem' }}>Local private and institutional services operating near you.</p>

          <div style={{ maxHeight: '450px', overflowY: 'auto', marginTop: '1rem', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
            {nearbyAmbulances.map((amb, i) => (
              <div key={i} style={{ padding: '1.25rem', borderBottom: i === nearbyAmbulances.length - 1 ? 'none' : '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{amb.name}</span>
                  <span style={{ 
                    fontSize: '0.7rem', padding: '2px 8px', borderRadius: '12px', fontWeight: 600,
                    backgroundColor: amb.status === 'Available' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    color: amb.status === 'Available' ? 'var(--success-color)' : 'var(--danger-color)'
                  }}>{amb.status}</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}><i className="fa-solid fa-location-dot"></i> {amb.location}</div>
                <button className="btn btn-outline" style={{ width: '100%', fontSize: '0.9rem', padding: '0.4rem', color: 'var(--primary-color)', borderColor: 'var(--primary-color)' }}>
                  <i className="fa-solid fa-phone"></i> {amb.phone}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 108 Emergency Banner */}
      <div className="card" style={{ 
        marginTop: '2rem', textAlign: 'center', border: 'none', 
        background: 'linear-gradient(135deg, #ef4444, #991b1b)', color: 'white',
        boxShadow: '0 10px 15px -3px rgba(239, 68, 68, 0.3)'
      }}>
        <h3 style={{ color: 'white', fontSize: '1.75rem', marginBottom: '0.5rem' }}>🚨 Emergency Support: Dial 108</h3>
        <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.1rem', marginBottom: 0 }}>
          Free trauma and medical assistance available 24/7 across Kerala. No internet required.
        </p>
      </div>
    </div>
  );
};

const History = ({ prescriptions, setPrescriptions }) => {
  const [isEditing, setIsEditing] = useState(null); // Index of prescription being edited
  const [form, setForm] = useState({ name: '', dosage: '', date: '' });

  const handleAddOrUpdate = () => {
    if (form.name && form.dosage && form.date) {
      if (isEditing !== null) {
        setPrescriptions(prescriptions.map((p, i) => i === isEditing ? form : p));
        setIsEditing(null);
      } else {
        setPrescriptions([...prescriptions, form]);
      }
      setForm({ name: '', dosage: '', date: '' });
    } else {
      alert("Please fill in all fields (Name, Dosage, and Physician/Date).");
    }
  };

  const startEdit = (index) => {
    setIsEditing(index);
    setForm(prescriptions[index]);
  };

  const deletePrescription = (index) => {
    if (confirm("Are you sure you want to delete this prescription?")) {
      setPrescriptions(prescriptions.filter((_, i) => i !== index));
    }
  };

  return (
    <div className="card animate-in">
      <h2 className="card-title"><i className="fa-solid fa-file-medical"></i> Patient History & Prescriptions</h2>
      
      {/* Management Form */}
      <div className="card" style={{ marginBottom: '2rem', backgroundColor: 'var(--bg-gray)', border: '1px dashed var(--primary-color)' }}>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
          {isEditing !== null ? <i className="fa-solid fa-pen-to-square"></i> : <i className="fa-solid fa-plus-circle"></i>} 
          {isEditing !== null ? ' Edit Medication' : ' Add New Medication'}
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <input 
              type="text" className="form-control" placeholder="Medication Name (e.g. Levetiracetam)"
              value={form.name} onChange={e => setForm({...form, name: e.target.value})}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <input 
              type="text" className="form-control" placeholder="Dosage (e.g. 500mg Twice Daily)"
              value={form.dosage} onChange={e => setForm({...form, dosage: e.target.value})}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <input 
              type="text" className="form-control" placeholder="Physician / Date"
              value={form.date} onChange={e => setForm({...form, date: e.target.value})}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleAddOrUpdate}>
              {isEditing !== null ? 'Update' : 'Add to List'}
            </button>
            {isEditing !== null && (
              <button className="btn btn-outline" onClick={() => { setIsEditing(null); setForm({ name: '', dosage: '', date: '' }); }}>
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>

      <h3 style={{ marginBottom: '1rem' }}>Current Prescriptions</h3>
      <ul className="log-list" style={{ border: '1px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden' }}>
        {prescriptions.length === 0 ? (
          <li className="log-item text-light" style={{ justifyContent: 'center', padding: '2rem' }}>
            No prescriptions found. Use the form above to add one.
          </li>
        ) : null}
        {prescriptions.map((p, i) => (
          <li key={i} className="log-item" style={{ padding: '1rem' }}>
            <div>
              <strong style={{ fontSize: '1.1rem', color: 'var(--text-dark)' }}>{p.name}</strong>
              <div style={{ color: 'var(--primary-color)', fontWeight: 500, marginTop: '0.25rem' }}>{p.dosage}</div>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}><i className="fa-solid fa-user-doctor"></i> {p.date}</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-outline" style={{ padding: '0.5rem', width: '40px', height: '40px' }} onClick={() => startEdit(i)} title="Edit">
                <i className="fa-solid fa-pen-to-square"></i>
              </button>
              <button 
                className="btn btn-outline" 
                style={{ padding: '0.5rem', width: '40px', height: '40px', color: 'var(--danger-color)', borderColor: 'var(--danger-color)' }} 
                onClick={() => deletePrescription(i)} 
                title="Delete"
              >
                <i className="fa-solid fa-trash"></i>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

const Help = () => (
  <div className="card">
    <h2 className="card-title"><i className="fa-solid fa-circle-info"></i> Help & Accessibility</h2>
    <h3>Voice Assistance</h3>
    <p>Voice prompts are activated automatically during high-risk events to guide caregivers.</p>
    <button className="btn btn-outline" onClick={() => {
      const msg = new SpeechSynthesisUtterance("Welcome to the Seizure Risk Monitoring app. Voice assistance is working.");
      window.speechSynthesis.speak(msg);
    }}>
      <i className="fa-solid fa-volume-high"></i> Test Audio
    </button>

    <h3 style={{ marginTop: '1.5rem' }}>Instructions</h3>
    <ol style={{ paddingLeft: '1.5rem' }}>
      <li>Navigate to the "Live Detection" page.</li>
      <li>Allow camera permissions when prompted.</li>
      <li>Ensure the patient's face is well lit and visible in the camera frame.</li>
      <li>The system will automatically calculate the risk score and sound alarms if necessary.</li>
    </ol>
  </div>
);


const Login = ({ onNavigate, setUser }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (response.ok) {
        setUser(data.user);
        localStorage.setItem('neuroguard_user', JSON.stringify(data.user));
        onNavigate('home');
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Connection error. Is backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card animate-in" style={{ maxWidth: '400px', margin: '3rem auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div className="hero-icon" style={{ width: '70px', height: '70px', fontSize: '2rem', margin: '0 auto 1rem' }}>
          <i className="fa-solid fa-lock"></i>
        </div>
        <h2 style={{ margin: 0 }}>Login to NeuroGuard</h2>
        <p className="text-light">Access your patient monitoring dashboard</p>
      </div>

      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input 
            type="email" className="form-control" placeholder="name@example.com" 
            value={email} onChange={e => setEmail(e.target.value)} required 
          />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input 
            type="password" className="form-control" placeholder="••••••••" 
            value={password} onChange={e => setPassword(e.target.value)} required 
          />
        </div>
        {error && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', textAlign: 'center', fontSize: '0.9rem' }}>{error}</div>}
        <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.8rem', fontSize: '1.1rem' }} disabled={loading}>
          {loading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>

      <div style={{ marginTop: '2rem', textAlign: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
        <p className="text-light" style={{ fontSize: '0.9rem' }}>
          Don't have an account? 
          <a href="#" onClick={(e) => { e.preventDefault(); onNavigate('signup'); }} style={{ color: 'var(--primary-color)', fontWeight: 'bold', marginLeft: '0.5rem' }}>
            Create Account
          </a>
        </p>
      </div>
    </div>
  );
};

const Signup = ({ onNavigate, setUser }) => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password !== formData.confirm) {
      setError("Passwords do not match!");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: formData.name, 
          email: formData.email, 
          password: formData.password 
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setUser(data.user);
        localStorage.setItem('neuroguard_user', JSON.stringify(data.user));
        onNavigate('home');
      } else {
        setError(data.message || 'Signup failed');
      }
    } catch (err) {
      setError('Connection error. Is backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card animate-in" style={{ maxWidth: '450px', margin: '3rem auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div className="hero-icon" style={{ width: '70px', height: '70px', fontSize: '2rem', margin: '0 auto 1rem' }}>
          <i className="fa-solid fa-user-plus"></i>
        </div>
        <h2 style={{ margin: 0 }}>Create Your Account</h2>
        <p className="text-light">Start protecting your loved ones today</p>
      </div>

      <form onSubmit={handleSignup}>
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input 
            type="text" className="form-control" placeholder="John Doe" 
            value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required 
          />
        </div>
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input 
            type="email" className="form-control" placeholder="name@example.com" 
            value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required 
          />
        </div>
        <div className="form-group">
          <label className="form-label">Create Password</label>
          <input 
            type="password" className="form-control" placeholder="••••••••" 
            value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required 
          />
        </div>
        <div className="form-group">
          <label className="form-label">Confirm Password</label>
          <input 
            type="password" className="form-control" placeholder="••••••••" 
            value={formData.confirm} onChange={e => setFormData({...formData, confirm: e.target.value})} required 
          />
        </div>
        {error && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', textAlign: 'center', fontSize: '0.9rem' }}>{error}</div>}
        <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.8rem', fontSize: '1.1rem' }} disabled={loading}>
          {loading ? 'Creating Account...' : 'Create Free Account'}
        </button>
      </form>

      <div style={{ marginTop: '2rem', textAlign: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
        <p className="text-light" style={{ fontSize: '0.9rem' }}>
          Already have an account? 
          <a href="#" onClick={(e) => { e.preventDefault(); onNavigate('login'); }} style={{ color: 'var(--primary-color)', fontWeight: 'bold', marginLeft: '0.5rem' }}>
            Login Here
          </a>
        </p>
      </div>
    </div>
  );
};

const EmergencyContacts = ({ contacts, setContacts }) => {
  const [newContact, setNewContact] = useState({ name: '', phone: '', relationship: 'Friend' });

  const addContact = () => {
    if (newContact.name && newContact.phone) {
      setContacts([...contacts, newContact]);
      setNewContact({ name: '', phone: '', relationship: 'Friend' });
    }
  };

  const removeContact = (index) => {
    if (confirm("Remove this contact from your Rescue Circle?")) {
      setContacts(contacts.filter((_, i) => i !== index));
    }
  };

  return (
    <div className="card animate-in">
      <h2 className="card-title"><i className="fa-solid fa-address-book"></i> Emergency Rescue Circle</h2>
      <p className="text-light" style={{ marginBottom: '2rem' }}>
        These trusted individuals will be automatically notified with your **live GPS location** if a critical 100% seizure risk is detected.
      </p>

      {/* Add Contact Form */}
      <div className="card" style={{ backgroundColor: 'var(--bg-gray)', border: '1px dashed var(--primary-color)', marginBottom: '2.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}><i className="fa-solid fa-user-plus"></i> Add to Circle</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '0.85rem' }}>Full Name</label>
            <input
              type="text" className="form-control" placeholder="e.g. Rahul K."
              value={newContact.name} onChange={e => setNewContact({ ...newContact, name: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '0.85rem' }}>Phone Number</label>
            <input
              type="tel" className="form-control" placeholder="+91-XXXXX-XXXXX"
              value={newContact.phone} onChange={e => setNewContact({ ...newContact, phone: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '0.85rem' }}>Relationship</label>
            <select 
              className="form-control" 
              value={newContact.relationship} 
              onChange={e => setNewContact({ ...newContact, relationship: e.target.value })}
            >
              <option>Family</option>
              <option>Friend</option>
              <option>Doctor</option>
              <option>Ambulance</option>
              <option>Guardian</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={addContact} style={{ height: '46px' }}><i className="fa-solid fa-plus"></i> Add</button>
        </div>
      </div>

      {/* Contacts Grid */}
      <h3 style={{ marginBottom: '1.5rem' }}><i className="fa-solid fa-user-group"></i> Your Rescue Members</h3>
      <div className="hospital-grid">
        {contacts.length === 0 ? <p className="text-light" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2rem' }}>No contacts added to your circle yet.</p> : null}
        {contacts.map((c, i) => (
          <div key={i} className="card hospital-card" style={{ margin: 0, padding: '1.5rem', position: 'relative', border: '1px solid var(--border-color)' }}>
            <button 
              onClick={() => removeContact(i)}
              style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', background: 'none', border: 'none', color: 'var(--danger-color)', cursor: 'pointer', fontSize: '1.25rem' }}
              title="Remove Contact"
            >
              <i className="fa-solid fa-circle-xmark"></i>
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ 
                width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'var(--secondary-color)', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', color: 'var(--primary-color)' 
              }}>
                <i className={`fa-solid ${c.relationship === 'Family' ? 'fa-house-user' : c.relationship === 'Doctor' ? 'fa-user-doctor' : c.relationship === 'Ambulance' ? 'fa-truck-medical' : 'fa-user'}`}></i>
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{c.name}</h3>
                <span style={{ 
                  display: 'inline-block', backgroundColor: 'var(--primary-color)', color: 'white', 
                  padding: '2px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase' 
                }}>{c.relationship}</span>
              </div>
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-dark)', marginBottom: '1.25rem', padding: '0.5rem', background: 'var(--bg-gray)', borderRadius: '8px', textAlign: 'center' }}>
              <i className="fa-solid fa-phone" style={{ marginRight: '0.5rem', color: 'var(--primary-color)' }}></i> {c.phone}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-outline" style={{ flex: 1, fontSize: '0.8rem', padding: '0.5rem', height: '36px' }} onClick={() => alert("Simulation: SMS Sent to " + c.name)}>
                <i className="fa-solid fa-comment-sms"></i> Test SMS
              </button>
              <button className="btn btn-outline" style={{ flex: 1, fontSize: '0.8rem', padding: '0.5rem', height: '36px' }} onClick={() => alert("Simulation: Diagnostic Call started for " + c.name)}>
                <i className="fa-solid fa-phone-volume"></i> Test Call
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Safety Item */}
      <div className="card" style={{ marginTop: '3rem', background: 'var(--bg-gray)', borderLeft: '10px solid var(--primary-color)', display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        <div style={{ fontSize: '3rem', color: 'var(--primary-color)' }}>
          <i className="fa-solid fa-shield-heart"></i>
        </div>
        <div>
          <h4 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>Automated Rescue Protocol</h4>
          <p style={{ fontSize: '0.9rem', marginBottom: 0 }}>
            In the event of a high-risk score, NeuroGuard will simultaneously notify all members listed here. 
            Ensure your contacts have their phones nearby and have the NeuroGuard notification channel enabled on Telegram.
          </p>
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---
const App = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [isDetectionRunning, setIsDetectionRunning] = useState(false);
  const [user, setUser] = useState(null); // Track logged-in user
  const [showAuthDropdown, setShowAuthDropdown] = useState(false); // Dropdown toggle state

  const [contacts, setContacts] = useState([
    { name: 'Primary Caregiver', phone: '+91-9000000000', relationship: 'Family' },
    { name: 'Arjun (Best Friend)', phone: '+91-9847012345', relationship: 'Friend' },
    { name: 'Sneha (Friend)', phone: '+91-9847054321', relationship: 'Friend' },
    { name: 'Dr. Ramesh (Neurologist)', phone: '+91-487-2345678', relationship: 'Doctor' }
  ]);
  const [prescriptions, setPrescriptions] = useState([
    { name: 'Levetiracetam', dosage: '500mg Twice Daily', date: 'Dr. Smith • 01 Mar 2026' },
    { name: 'Lamotrigine', dosage: '100mg Morning', date: 'Dr. Smith • 15 Jan 2026' }
  ]);

  useEffect(() => {
    const savedUser = localStorage.getItem('neuroguard_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('neuroguard_user');
    setUser(null);
    handleNavigate('home');
  };

  const handleNavigate = (page) => {
    if (isDetectionRunning) {
      alert("Please stop the live detection before navigating to another page.");
      return;
    }
    setCurrentPage(page);
    setShowAuthDropdown(false); // Close dropdown on navigate
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home': return <Home onNavigate={handleNavigate} />;
      case 'live': return <LiveDetection contacts={contacts} onDetectionChange={setIsDetectionRunning} />;
      case 'about': return <About />;
      case 'contacts': return <EmergencyContacts contacts={contacts} setContacts={setContacts} />;
      case 'hospitals': return <Hospitals />;
      case 'ambulance': return <AmbulanceBooking />;
      case 'history': return <History prescriptions={prescriptions} setPrescriptions={setPrescriptions} />;
      case 'login': return <Login onNavigate={handleNavigate} setUser={setUser} />;
      case 'signup': return <Signup onNavigate={handleNavigate} setUser={setUser} />;
      case 'help': return <Help />;
      default: return <Home onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="nav-brand" onClick={() => handleNavigate('home')}>
          <i className="fa-solid fa-brain"></i> NeuroGuard
        </div>
        <div className="nav-links">
          <button className={`nav-link ${currentPage === 'home' ? 'active' : ''}`} onClick={() => handleNavigate('home')}>Home</button>
          <button className={`nav-link ${currentPage === 'live' ? 'active' : ''}`} onClick={() => handleNavigate('live')}>Live Detection</button>
          <button className={`nav-link ${currentPage === 'hospitals' ? 'active' : ''}`} onClick={() => handleNavigate('hospitals')}>Hospitals & Doctors</button>
          <button className={`nav-link ${currentPage === 'ambulance' ? 'active' : ''}`} onClick={() => handleNavigate('ambulance')}>Ambulance</button>
          <button className={`nav-link ${currentPage === 'contacts' ? 'active' : ''}`} onClick={() => handleNavigate('contacts')}>Contacts</button>
          <button className={`nav-link ${currentPage === 'history' ? 'active' : ''}`} onClick={() => handleNavigate('history')}>History</button>
          <button className={`nav-link ${currentPage === 'about' ? 'active' : ''}`} onClick={() => handleNavigate('about')}>About</button>
          <button className={`nav-link ${currentPage === 'help' ? 'active' : ''}`} onClick={() => handleNavigate('help')} title="Help"><i className="fa-solid fa-circle-question"></i></button>
          
          {/* User Auth Dropdown */}
          <div className="nav-auth-container">
            <button 
              className="nav-auth-trigger" 
              onClick={() => setShowAuthDropdown(!showAuthDropdown)}
              title={user ? `Logged in as ${user.name}` : "Account Options"}
            >
              {user ? (
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 600 }}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
              ) : (
                <i className="fa-solid fa-user-circle"></i>
              )}
            </button>

            {showAuthDropdown && (
              <div className="nav-dropdown-menu">
                {user ? (
                  <>
                    <div className="user-info-header">
                      <i className="fa-solid fa-user-check"></i> {user.name}
                    </div>
                    <button className="dropdown-item" onClick={() => handleNavigate('history')}>
                      <i className="fa-solid fa-clock-rotate-left"></i> My History
                    </button>
                    <button className="dropdown-item danger" onClick={() => { handleLogout(); setShowAuthDropdown(false); }}>
                      <i className="fa-solid fa-right-from-bracket"></i> Logout
                    </button>
                  </>
                ) : (
                  <>
                    <button className="dropdown-item" onClick={() => handleNavigate('login')}>
                      <i className="fa-solid fa-right-to-bracket"></i> Login
                    </button>
                    <button className="dropdown-item" onClick={() => handleNavigate('signup')}>
                      <i className="fa-solid fa-user-plus"></i> Sign Up
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </nav>

      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
