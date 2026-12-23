import React, { useState } from 'react';
import SectionShell from './SectionShell';
import { API_URL } from '../config';
import { useContent } from '../content/useContent';
import type { Section } from '../content/types';
import { Mail, Phone, MapPin, Send, CheckCircle } from 'lucide-react';
import axios from 'axios';

const Contact = ({ section }: { section: Section }) => {
  const { settings } = useContent();
  const details = [
    { label: 'Email', value: settings.email, Icon: Mail },
    { label: 'Phone', value: settings.phone, Icon: Phone },
    { label: 'Location', value: settings.location, Icon: MapPin },
  ].filter((d) => d.value);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
 setIsSubmitting(true); // Start loading
  
  try {
    await axios.post(`${API_URL}/send-email`, formData);
    setIsSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });

    setTimeout(() => setIsSubmitted(false), 5000);
  } catch (err) {
    console.error('Could not send message:', err);
    alert((axios.isAxiosError(err) && err.response?.data?.message) || 'Failed to send message');
  }finally {
    setIsSubmitting(false); // Stop loading 
  }

  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <SectionShell section={section} shaded>
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10 mb-8">
              <h3 className="text-2xl font-bold text-white mb-6">{settings.contactHeading}</h3>
              <p className="text-purple-200 text-lg leading-relaxed mb-8">{settings.contactText}</p>

              <div className="space-y-4">
                {details.map(({ label, value, Icon }) => (
                  <div key={label} className="flex items-center gap-4">
                    <div className="bg-gradient-to-r from-accent to-accent2 p-3 rounded-xl">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-white font-medium">{label}</p>
                      <p className="text-purple-200 break-all">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
            <h3 className="text-2xl font-bold text-white mb-6">Send Message</h3>
           {isSubmitting ? (
  // 🔄 Spinner UI
  <div className="text-center py-12">
    <svg className="animate-spin h-12 w-12 text-purple-400 mx-auto mb-4" viewBox="0 0 24 24">
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
        fill="none"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
    <p className="text-purple-200 text-lg">Sending your message...</p>
  </div>
) : isSubmitted ? (
  // ✅ Success UI
  <div className="text-center py-8">
    <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
    <h4 className="text-xl font-bold text-white mb-2">Message Sent!</h4>
    <p className="text-purple-200">Thank you for your message. I'll get back to you soon.</p>
  </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your Name"
                      required
                      className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-300 focus:bg-white/10 focus:border-purple-400 focus:outline-none transition-all duration-300"
                    />
                  </div>
                  <div>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Your Email"
                      required
                      className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-300 focus:bg-white/10 focus:border-purple-400 focus:outline-none transition-all duration-300"
                    />
                  </div>
                </div>

                <div>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Subject"
                    required
                    className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-300 focus:bg-white/10 focus:border-purple-400 focus:outline-none transition-all duration-300"
                  />
                </div>

                <div>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Your Message"
                    required
                    rows={5}
                    className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-300 focus:bg-white/10 focus:border-purple-400 focus:outline-none transition-all duration-300 resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-accent to-accent2 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:shadow-lg hover:shadow-accent/25 transition-all duration-300 transform hover:scale-105 inline-flex items-center justify-center gap-3"
                >
                  Send Message
                  <Send className="w-5 h-5" />
                </button>
              </form>
            )}
          </div>
        </div>
    </SectionShell>
  );
};

export default Contact;