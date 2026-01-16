import { Link } from "react-router-dom";
import { FaLinkedin, FaTwitter, FaFacebook, FaInstagram } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-blue-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 mb-6">
              <div className="h-12 w-12 rounded-lg bg-linear-to-br from-blue-400 to-sky-300 flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-2xl">🧭</span>
              </div>
              <div>
                <span className="text-3xl font-bold text-white">Career Compass</span>
                <p className="text-blue-200 -mt-1">Career Excellence Platform</p>
              </div>
            </div>
            <p className="text-blue-200 max-w-md">
              We empower professionals and organizations to achieve their career 
              and hiring goals through cutting-edge technology and personalized support.
            </p>
            
            
          </div>
          
          {/* Quick Links */}
          <div>
          </div>
          
          {/* Company Links */}
          <div>
            
            <ul className="space-y-3">
              <li><Link to="/public-jobs" className="text-blue-200 hover:text-white transition">Browse Jobs</Link></li>
              <li><Link to="/login" className="text-blue-200 hover:text-white transition">CV Builder</Link></li>
              <li><Link to="/about" className="text-blue-200 hover:text-white transition">About Us</Link></li>
            </ul>
          </div>
        </div>
        
        {/* Bottom Section */}
        <div className="mt-12 pt-8 border-t border-blue-800">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-blue-300 text-sm">
              © {new Date().getFullYear()} Jobsite, Inc. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}