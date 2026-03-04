import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { profileAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Profile as ProfileType } from '../types';
import { Button } from '../components/Button';
import { Input, Select } from '../components/Input';
import './Profile.scss';

const Profile: React.FC = () => {
    const { user, refreshUser } = useAuth();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState<Partial<ProfileType>>({
        age: 25,
        height: 175,
        weight: 70,
        gender: 'male',
        fitnessGoal: 'maintaining',
        trainingType: 'gym',
        activityLevel: 'moderate',
        experienceLevel: 'beginner',
    });

    useEffect(() => {
        if (user?.profile) {
            setFormData(user.profile);
        }
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: ['age', 'height', 'weight'].includes(name) ? Number(value) : value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await profileAPI.createOrUpdate(formData);
            await refreshUser(); // Call refreshUser after successful update
            toast.success('Profile updated successfully!');
        } catch (error) {
            console.error('Error updating profile:', error);
            toast.error('Failed to update profile.');
        } finally {
            setLoading(false);
        }
    };

    const calculateBMI = () => {
        if (!formData.height || !formData.weight) return null;
        const heightInMeters = formData.height / 100;
        return (formData.weight / (heightInMeters * heightInMeters)).toFixed(1);
    };

    const getBMICategory = (bmi: number) => {
        if (bmi < 18.5) return { label: 'Underweight', color: '#3b82f6' };
        if (bmi < 25) return { label: 'Healthy', color: '#afff00' };
        if (bmi < 30) return { label: 'Overweight', color: '#f59e0b' };
        return { label: 'Obese', color: '#ef4444' };
    };

    const bmiValue = Number(calculateBMI());
    const bmiInfo = bmiValue ? getBMICategory(bmiValue) : null;

    return (
        <div className="profile">
            <div className="profile__content">
                <aside className="profile__sidebar">
                    <div className="profile__card profile__card--hero">
                        <div className="profile__avatar-wrapper">
                            <div className="profile__avatar">
                                {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
                            </div>
                        </div>
                        <h2 className="profile__name">{user?.name || 'Your Name'}</h2>
                        <p className="profile__email">{user?.email}</p>

                        <div className="profile__stats-grid">
                            <div className="profile__stat-card">
                                <span className="profile__stat-card-label">Weight</span>
                                <span className="profile__stat-card-value">{formData.weight}<span>kg</span></span>
                            </div>
                            <div className="profile__stat-card">
                                <span className="profile__stat-card-label">Height</span>
                                <span className="profile__stat-card-value">{formData.height}<span>cm</span></span>
                            </div>
                        </div>
                    </div>

                    {bmiValue && (
                        <div className="profile__progress-highlight">
                            <div className="profile__progress-highlight-icon">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12s4.477 10 10 10 10-4.477 10-10z" />
                                    <path d="m9 12 2 2 4-4" />
                                </svg>
                            </div>
                            <div className="profile__progress-highlight-content">
                                <h4>BMI Status: {bmiValue}</h4>
                                <p style={{ color: bmiInfo?.color }}>{bmiInfo?.label}</p>
                            </div>
                        </div>
                    )}
                </aside>

                <main className="profile__main">
                    <div className="profile__card" style={{ padding: '2rem' }}>
                        <h3 className="profile__section-title">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                <circle cx="12" cy="7" r="4" />
                            </svg>
                            Personal Information
                        </h3>

                        <form onSubmit={handleSubmit} className="profile__form">
                            <div className="profile__form-group">
                                <Input
                                    label="Age"
                                    type="number"
                                    name="age"
                                    value={formData.age}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="profile__form-group">
                                <Select
                                    label="Gender"
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleChange}
                                    options={[
                                        { value: 'male', label: 'Male' },
                                        { value: 'female', label: 'Female' },
                                        { value: 'other', label: 'Other' }
                                    ]}
                                />
                            </div>

                            <div className="profile__form-group">
                                <Input
                                    label="Weight (kg)"
                                    type="number"
                                    name="weight"
                                    value={formData.weight}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="profile__form-group">
                                <Input
                                    label="Height (cm)"
                                    type="number"
                                    name="height"
                                    value={formData.height}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="profile__form-group">
                                <Select
                                    label="Fitness Goal"
                                    name="fitnessGoal"
                                    value={formData.fitnessGoal}
                                    onChange={handleChange}
                                    options={[
                                        { value: 'cutting', label: 'Cutting' },
                                        { value: 'bulking', label: 'Bulking' },
                                        { value: 'maintaining', label: 'Maintaining' }
                                    ]}
                                />
                            </div>

                            <div className="profile__form-group">
                                <Select
                                    label="Experience Level"
                                    name="experienceLevel"
                                    value={formData.experienceLevel}
                                    onChange={handleChange}
                                    options={[
                                        { value: 'beginner', label: 'Beginner' },
                                        { value: 'intermediate', label: 'Intermediate' },
                                        { value: 'advanced', label: 'Advanced' }
                                    ]}
                                />
                            </div>

                            <div className="profile__form-group">
                                <Select
                                    label="Training Type"
                                    name="trainingType"
                                    value={formData.trainingType}
                                    onChange={handleChange}
                                    options={[
                                        { value: 'gym', label: 'Gym' },
                                        { value: 'calisthenics', label: 'Calisthenics' },
                                        { value: 'home', label: 'Home' }
                                    ]}
                                />
                            </div>

                            <div className="profile__form-group">
                                <Select
                                    label="Activity Level"
                                    name="activityLevel"
                                    value={formData.activityLevel}
                                    onChange={handleChange}
                                    options={[
                                        { value: 'sedentary', label: 'Sedentary' },
                                        { value: 'light', label: 'Lightly Active' },
                                        { value: 'moderate', label: 'Moderately Active' },
                                        { value: 'very_active', label: 'Very Active' }
                                    ]}
                                />
                            </div>

                            <div className="profile__form-actions">
                                <Button type="submit" disabled={loading}>
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </div>
                        </form>
                    </div>

                    <div className="profile__card" style={{ padding: '2rem' }}>
                        <h3 className="profile__section-title">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                            Account Security
                        </h3>
                        <p style={{ color: '#a0a0a0', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                            Your account is secured with end-to-end encryption. You can manage your security settings here.
                        </p>
                        <Button
                            variant="secondary"
                            onClick={() => toast.error('Change password coming soon!')}
                        >
                            Change Password
                        </Button>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Profile;
