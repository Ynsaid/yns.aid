'use client';

import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, MapPin, Phone } from 'lucide-react';
import emailjs from 'emailjs-com';
import { toast } from 'sonner'; 

import { useTranslation } from 'react-i18next';

const Contact = () => {
  const form = useRef<HTMLFormElement>(null);
const sending = useRef(false);
const [loading, setLoading] = useState(false);

 const { t, i18n } = useTranslation();



async function sendEmail(
  event: React.FormEvent<HTMLFormElement>
) {
  event.preventDefault();

  if (!form.current || sending.current) return;

  const ar = i18n.dir() === "rtl";
  const fields = new FormData(form.current);

if (
  ["user_name", "user_email", "message"].some(
    (name) => !String(fields.get(name) ?? "").trim()
  )
) {
  toast.error(
    ar
      ? "أكمل جميع الحقول."
      : "Please complete all fields."
  );

  return;
}

  const {
    VITE_SERVICE: service,
    VITE_TEMPLATE: template,
    VITE_PUBLIC_KEY: key,
  } = import.meta.env;

  if (!service || !template || !key) {
    toast.error(
      ar
        ? "الإرسال غير متاح حاليًا. استخدم البريد المباشر."
        : "Please email me directly."
    );

    return;
  }

  sending.current = true;
  setLoading(true);

  try {
    await emailjs.sendForm(
      service,
      template,
      form.current,
      key
    );

    form.current?.reset();

    toast.success(
      ar
        ? "تم إرسال الرسالة بنجاح."
        : "Message sent successfully."
    );
  } catch {
    toast.error(
      ar
        ? "تعذر إرسال الرسالة. حاول مجددًا."
        : "Failed to send message. Try again."
    );
  } finally {
    sending.current = false;
    setLoading(false);
  }
}

  return (
    <section id="contact" className="py-20 px-4  relative bg-white dark:bg-blue-900/20"> 
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl font-bold text-dark dark:text-white text-center mb-12">
          {t('contact.title')}
        </h2>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-8">
            <div>
              <h3 className="text-2xl font-semibold text-dark dark:text-white mb-4">{
                t('contact.subtitle')
              }</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                {t('contact.description')}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-blue-400" />
                <span className="text-gray-600 dark:text-gray-300">younesaid2003@gmail.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-5 w-5 text-blue-400" />
                <span className="text-gray-600 dark:text-gray-300">+213795065655</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-blue-400" />
                <span className="text-gray-600 dark:text-gray-300">Medea, Algeria</span>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <form ref={form} onSubmit={sendEmail} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-600 dark:text-gray-300">
                {t('contact.name')}
              </Label>
              <Input
                id="name"
                name="user_name"
                placeholder={t('contact.name')}
                className="bg-black/5 dark:bg-white/5 border-black/20 dark:border-white/20 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-600 dark:text-gray-300">{
                t('contact.email')
              }</Label>
              <Input
                id="email"
                type="email"
                name="user_email"
                placeholder="your.email@example.com"
                className="bg-black/5 dark:bg-white/5 border-black/20 dark:border-white/20 text-white placeholder:text-gray-400"
                required
              />

            </div>
            
            <div className="space-y-2">
              <Label htmlFor="message" className="text-gray-600 dark:text-gray-300">{t('contact.message')}</Label>
              <textarea
                id="message"
                name="message"
                rows={4}
                placeholder={t('contact.message')}
                className="w-full px-3 py-2 bg-black/5 dark:bg-white/5 border-black/20 dark:border-white/20 rounded-md text-white placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-white"
                required
              />
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r border-white/10 text-white dark:text-white from-blue-600 to-blue-600 hover:from-blue-700 hover:to-blue-700 hover:transition-all duration-300 ease-in-out"
              aria-label="Submit Message button"
            >
              {loading ? t('contact.sending') : t('contact.send')}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
