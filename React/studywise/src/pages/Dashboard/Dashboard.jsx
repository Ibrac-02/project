import { useGrade } from '../../utils/useGrade'
import Footer from '../../components/Footer/Footer'
import Header from '../../components/Header/Header'
import MobileBottomNav from '../../components/MobileBottomNav/MobileBottomNav'
import MotivationSection from '../../components/MotivationSection/MotivationSection'
import QuickAccess from '../../components/QuickAccess/QuickAccess'
import RecentlyViewed from '../../components/RecentlyViewed/RecentlyViewed'
import SubjectsSection from '../../components/SubjectsSection/SubjectsSection'
import WelcomeBanner from '../../components/WelcomeBanner/WelcomeBanner'
import './Dashboard.css'

export default function Dashboard() {
  const [grade] = useGrade()
  return (
    <div className="dashboard">
      <Header />
      <main id="main-content" className="dashboard__main">
        <WelcomeBanner />
        {grade === '11' ? <div className="dashboard__content">
          <div className="dashboard__primary">
            <QuickAccess />
            <SubjectsSection />
          </div>
          <aside className="dashboard__secondary">
            <MotivationSection />
            <RecentlyViewed />
          </aside>
        </div> : <p className="dashboard__notice">Grade {grade} resources are coming soon. Select Grade 11 to browse current resources.</p>}
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  )
}
