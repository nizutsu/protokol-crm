"use client";

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { CheckCircle2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- ZOD SCHEMAS ---

const b2cSchema = z.object({
  clientType: z.literal('B2C'),
  lastName: z.string().min(1, "Обязательное поле"),
  firstName: z.string().min(1, "Обязательное поле"),
  phone: z.string().min(11, "Минимум 11 символов"),
  email: z.string().email("Неверный формат email").optional().or(z.literal('')),
  issue: z.string().min(10, "Опишите суть проблемы (минимум 10 символов)"),
});

const b2bSchema = z.object({
  clientType: z.literal('B2B'),
  inn: z.string().length(10, "ИНН юр. лица должен содержать 10 цифр"),
  companyName: z.string().min(1, "Обязательное поле"),
  contactName: z.string().min(1, "Обязательное поле"),
  phone: z.string().min(11, "Минимум 11 символов"),
  email: z.string().email("Неверный формат email"),
  issue: z.string().min(10, "Опишите суть проблемы (минимум 10 символов)"),
});

const manualIntakeSchema = z.discriminatedUnion('clientType', [b2cSchema, b2bSchema]);
export type ManualIntakeFormData = z.infer<typeof manualIntakeSchema>;

const contractSchema = z.object({
  clientType: z.enum(["ФИЗИЧЕСКОЕ ЛИЦО", "ЮРИДИЧЕСКОЕ ЛИЦО"]),
  passportSeriesNumber: z.string().min(10, "Введите серию и номер (10 цифр)"),
  passportIssuedBy: z.string().min(1, "Обязательное поле"),
  passportIssueDate: z.string().min(1, "Обязательное поле"),
  passportCode: z.string().min(6, "Код подразделения (6 цифр)"),
  birthPlace: z.string().min(1, "Обязательное поле"),
  birthDate: z.string().min(1, "Обязательное поле"),
  registrationAddress: z.string().min(1, "Обязательное поле"),
  actualAddress: z.string().min(1, "Обязательное поле"),
  sameAsRegistration: z.boolean().optional(),
  inn: z.string().min(12, "ИНН физ. лица содержит 12 цифр").max(12, "ИНН физ. лица содержит 12 цифр"),
  snils: z.string().min(11, "СНИЛС содержит 11 цифр"),
  subject: z.string().min(1, "Обязательное поле"),
  amount: z.string().min(1, "Обязательное поле"),
  paymentType: z.enum(["Оплата сразу", "Рассрочка"]),
  phone: z.string().min(11, "Неверный формат телефона"),
  email: z.string().email("Неверный формат email").optional().or(z.literal('')),
});

type ContractFormData = z.infer<typeof contractSchema>;

// --- UI COMPONENTS ---

const InputField = React.forwardRef<HTMLInputElement, any>(({ label, error, className = '', ...props }, ref) => (
  <div className="flex flex-col gap-1 w-full">
    <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">{label}</label>
    <input 
      ref={ref}
      className={`bg-transparent border-b ${error ? 'border-rose-500' : 'border-zinc-300'} py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 focus:ring-0 transition-colors placeholder:text-zinc-300 ${className}`}
      {...props}
    />
    {error && <span className="text-rose-600 text-xs mt-1">{error.message}</span>}
  </div>
));
InputField.displayName = 'InputField';

const TextareaField = React.forwardRef<HTMLTextAreaElement, any>(({ label, error, className = '', ...props }, ref) => (
  <div className="flex flex-col gap-1 w-full">
    <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">{label}</label>
    <textarea 
      ref={ref}
      className={`bg-transparent border-b ${error ? 'border-rose-500' : 'border-zinc-300'} py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 focus:ring-0 transition-colors placeholder:text-zinc-300 resize-none min-h-[80px] ${className}`}
      {...props}
    />
    {error && <span className="text-rose-600 text-xs mt-1">{error.message}</span>}
  </div>
));
TextareaField.displayName = 'TextareaField';

// --- MANUAL INTAKE FORM ---

export function ManualIntakeForm({ onSuccess, onCancel }: { onSuccess?: (data: ManualIntakeFormData) => void, onCancel?: () => void }) {
  const [isSuccess, setIsSuccess] = useState(false);
  
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting }, reset } = useForm<ManualIntakeFormData>({
    resolver: zodResolver(manualIntakeSchema),
    defaultValues: {
      clientType: 'B2C'
    }
  });

  const clientType = watch('clientType');

  const onSubmit = async (data: ManualIntakeFormData) => {
    await new Promise(resolve => setTimeout(resolve, 800)); // Simulate API call
    setIsSuccess(true);
    if (onSuccess) {
      setTimeout(() => {
        onSuccess(data);
        setIsSuccess(false);
        reset();
      }, 1000);
    } else {
      setTimeout(() => {
        setIsSuccess(false);
        reset();
      }, 3000);
    }
  };

  return (
    <div className="bg-white p-8 border-none w-full relative overflow-hidden flex flex-col h-full">
      <AnimatePresence>
        {isSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-white z-10 flex flex-col items-center justify-center gap-4"
          >
            <CheckCircle2 className="w-8 h-8 text-zinc-900" />
            <span className="text-sm font-mono uppercase tracking-widest text-zinc-900">Лид успешно создан</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-8 flex-1">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium tracking-tight text-zinc-900 uppercase">Ручной ввод лида</h2>
            {onCancel && (
              <button type="button" onClick={onCancel} className="text-zinc-400 hover:text-zinc-900 transition-colors">
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          
          <div className="flex gap-6 border-b border-zinc-200">
            <button
              type="button"
              onClick={() => setValue('clientType', 'B2C')}
              className={`pb-2 text-xs font-mono uppercase tracking-widest transition-colors ${clientType === 'B2C' ? 'text-zinc-900 border-b-2 border-zinc-900' : 'text-zinc-400 hover:text-zinc-600'}`}
            >
              ФИЗИЧЕСКОЕ ЛИЦО (B2C)
            </button>
            <button
              type="button"
              onClick={() => setValue('clientType', 'B2B')}
              className={`pb-2 text-xs font-mono uppercase tracking-widest transition-colors ${clientType === 'B2B' ? 'text-zinc-900 border-b-2 border-zinc-900' : 'text-zinc-400 hover:text-zinc-600'}`}
            >
              ЮРИДИЧЕСКОЕ ЛИЦО (B2B)
            </button>
          </div>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6 flex-1">
          {clientType === 'B2C' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-6">
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Фамилия" placeholder="Иванов" error={(errors as any).lastName} {...register('lastName')} />
                <InputField label="Имя" placeholder="Иван" error={(errors as any).firstName} {...register('firstName')} />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Телефон" placeholder="+7 (999) 000-00-00" className="font-mono" error={(errors as any).phone} {...register('phone')} />
                <InputField label="Email (необязательно)" placeholder="ivan@example.com" error={(errors as any).email} {...register('email')} />
              </div>
              
              <TextareaField label="Суть проблемы" placeholder="Краткое описание ситуации..." error={(errors as any).issue} {...register('issue')} />
            </motion.div>
          )}

          {clientType === 'B2B' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-6">
              <div className="grid grid-cols-2 gap-4">
                <InputField label="ИНН" placeholder="8602000000" className="font-mono" error={(errors as any).inn} {...register('inn')} />
                <InputField label="Наименование компании" placeholder='ООО "Вектор"' error={(errors as any).companyName} {...register('companyName')} />
              </div>
              
              <InputField label="Контактное лицо (ФИО)" placeholder="Смирнов Алексей Викторович" error={(errors as any).contactName} {...register('contactName')} />
              
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Телефон представителя" placeholder="+7 (999) 000-00-00" className="font-mono" error={(errors as any).phone} {...register('phone')} />
                <InputField label="Email" placeholder="corp@example.com" error={(errors as any).email} {...register('email')} />
              </div>
              
              <TextareaField label="Суть проблемы" placeholder="Краткое описание ситуации..." error={(errors as any).issue} {...register('issue')} />
            </motion.div>
          )}

          <div className="mt-auto pt-6">
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-zinc-900 text-white py-4 text-xs font-mono uppercase tracking-widest hover:bg-zinc-800 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'ОБРАБОТКА...' : 'СОЗДАТЬ ЛИД'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- CONTRACT FORM ---

export function ContractForm() {
  const [isSuccess, setIsSuccess] = useState(false);
  
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting }, reset } = useForm<ContractFormData>({
    resolver: zodResolver(contractSchema),
    defaultValues: {
      clientType: 'ФИЗИЧЕСКОЕ ЛИЦО',
      paymentType: 'Оплата сразу',
      sameAsRegistration: false
    }
  });

  const sameAsRegistration = watch('sameAsRegistration');
  const registrationAddress = watch('registrationAddress');
  const clientType = watch('clientType');

  useEffect(() => {
    if (sameAsRegistration) {
      setValue('actualAddress', registrationAddress || '', { shouldValidate: true });
    }
  }, [sameAsRegistration, registrationAddress, setValue]);

  const onSubmit = async (data: ContractFormData) => {
    console.log("Валидация формы пройдена. Данные договора:", data);
    await new Promise(resolve => setTimeout(resolve, 1200)); // Simulate API call
    setIsSuccess(true);
    reset();
    setTimeout(() => setIsSuccess(false), 4000);
  };

  return (
    <div className="bg-white p-8 lg:p-12 border border-zinc-200 max-w-4xl w-full relative">
      <AnimatePresence>
        {isSuccess && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-white/90 backdrop-blur-sm z-10 flex flex-col items-center justify-center gap-4"
          >
            <CheckCircle2 className="w-12 h-12 text-zinc-900" />
            <span className="text-sm font-mono uppercase tracking-widest text-zinc-900">Договор сгенерирован и внесен в реестр</span>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="mb-10 flex items-end justify-between border-b border-zinc-200 pb-6">
        <div>
          <h2 className="text-2xl font-medium tracking-tight text-zinc-900 uppercase">Форма заключения договора</h2>
          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-2 block">The Master Contract Form</span>
        </div>
        
        {/* Toggle */}
        <div className="flex bg-zinc-100 p-1">
          <button 
            type="button"
            onClick={() => setValue('clientType', 'ФИЗИЧЕСКОЕ ЛИЦО')}
            className={`px-4 py-2 text-[10px] font-mono uppercase tracking-widest transition-colors ${clientType === 'ФИЗИЧЕСКОЕ ЛИЦО' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
          >
            Физическое лицо
          </button>
          <button 
            type="button"
            onClick={() => setValue('clientType', 'ЮРИДИЧЕСКОЕ ЛИЦО')}
            className={`px-4 py-2 text-[10px] font-mono uppercase tracking-widest transition-colors ${clientType === 'ЮРИДИЧЕСКОЕ ЛИЦО' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
          >
            Юридическое лицо
          </button>
        </div>
      </header>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-12">
        
        {/* Block 1: Personal Data */}
        <section className="flex flex-col gap-6">
          <h3 className="text-[10px] font-mono text-zinc-900 uppercase tracking-widest border-b border-zinc-100 pb-2">Блок 1: Персональные данные</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <InputField label="Серия и номер паспорта" placeholder="1234 567890" error={errors.passportSeriesNumber} {...register('passportSeriesNumber')} />
            <InputField label="Дата выдачи" placeholder="ДД.ММ.ГГГГ" error={errors.passportIssueDate} {...register('passportIssueDate')} />
            <InputField label="Код подразделения" placeholder="123-456" error={errors.passportCode} {...register('passportCode')} />
            <div className="md:col-span-2 lg:col-span-3">
              <InputField label="Кем выдан" placeholder="УМВД России по г. Сургуту..." error={errors.passportIssuedBy} {...register('passportIssuedBy')} />
            </div>
            <div className="md:col-span-2">
              <InputField label="Место рождения" placeholder="г. Сургут, Тюменская обл." error={errors.birthPlace} {...register('birthPlace')} />
            </div>
            <InputField label="Дата рождения" placeholder="ДД.ММ.ГГГГ" error={errors.birthDate} {...register('birthDate')} />
          </div>
        </section>

        {/* Block 2: Addresses & Identifiers */}
        <section className="flex flex-col gap-6">
          <h3 className="text-[10px] font-mono text-zinc-900 uppercase tracking-widest border-b border-zinc-100 pb-2">Блок 2: Адреса и идентификаторы</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4 md:col-span-2">
              <InputField label="Место регистрации (с индексом)" placeholder="628400, ХМАО - Югра, г. Сургут, ул. Ленина, д. 1, кв. 1" error={errors.registrationAddress} {...register('registrationAddress')} />
              
              <div className="flex flex-col gap-2">
                <InputField 
                  label="Фактическое место проживания (с индексом)" 
                  placeholder="628400, ХМАО - Югра, г. Сургут..." 
                  error={errors.actualAddress} 
                  disabled={sameAsRegistration}
                  {...register('actualAddress')} 
                />
                <label className="flex items-center gap-2 cursor-pointer mt-1 w-max">
                  <input 
                    type="checkbox" 
                    className="w-3.5 h-3.5 border-zinc-300 text-zinc-900 focus:ring-0 rounded-none bg-transparent"
                    {...register('sameAsRegistration')}
                  />
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Совпадает с адресом регистрации</span>
                </label>
              </div>
            </div>
            
            <InputField label="ИНН" placeholder="123456789012" error={errors.inn} {...register('inn')} />
            <InputField label="СНИЛС" placeholder="123-456-789 00" error={errors.snils} {...register('snils')} />
          </div>
        </section>

        {/* Block 3: Contract Specifics */}
        <section className="flex flex-col gap-6">
          <h3 className="text-[10px] font-mono text-zinc-900 uppercase tracking-widest border-b border-zinc-100 pb-2">Блок 3: Спецификация договора</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-3">
              <InputField label="Предмет договора" placeholder="Представление интересов в суде первой инстанции..." error={errors.subject} {...register('subject')} />
            </div>
            <InputField label="Сумма договора (₽)" placeholder="150 000" error={errors.amount} {...register('amount')} />
            
            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">Тип оплаты</label>
              <div className="flex items-center gap-6 mt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" value="Оплата сразу" className="w-3.5 h-3.5 border-zinc-300 text-zinc-900 focus:ring-0 bg-transparent" {...register('paymentType')} />
                  <span className="text-xs text-zinc-900">Оплата сразу</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" value="Рассрочка" className="w-3.5 h-3.5 border-zinc-300 text-zinc-900 focus:ring-0 bg-transparent" {...register('paymentType')} />
                  <span className="text-xs text-zinc-900">Рассрочка</span>
                </label>
              </div>
              {errors.paymentType && <span className="text-rose-600 text-xs mt-1">{errors.paymentType.message}</span>}
            </div>
          </div>
        </section>

        {/* Block 4: Contacts */}
        <section className="flex flex-col gap-6">
          <h3 className="text-[10px] font-mono text-zinc-900 uppercase tracking-widest border-b border-zinc-100 pb-2">Блок 4: Контакты</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField label="Телефон" placeholder="+7 (999) 000-00-00" error={errors.phone} {...register('phone')} />
            <InputField label="Email" placeholder="client@example.com" error={errors.email} {...register('email')} />
          </div>
        </section>

        <div className="pt-6 border-t border-zinc-200 flex justify-end">
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="px-8 py-4 bg-zinc-900 text-white text-xs font-mono uppercase tracking-widest hover:bg-zinc-800 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? 'ОБРАБОТКА ДАННЫХ...' : 'СГЕНЕРИРОВАТЬ И ВНЕСТИ В РЕЕСТР'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function SystemFormsDemo() {
  return (
    <div className="min-h-screen bg-zinc-50 p-8 lg:p-12 flex flex-col items-center gap-12">
      <div className="w-full max-w-4xl flex flex-col gap-2">
        <h1 className="text-2xl font-medium tracking-tight text-zinc-900">System Data Entry</h1>
        <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest">Просмотр компонентов форм</p>
      </div>
      
      <div className="w-full max-w-md h-[600px] border border-zinc-200">
        <ManualIntakeForm />
      </div>
      <ContractForm />
    </div>
  );
}
