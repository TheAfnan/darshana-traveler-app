import {useTravelList} from '../hooks/useTravelList'
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Mail, User, Phone, LogOut, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../services/api';

const Profile = () => {
  const {list}=useTravelList()
  const navigate = useNavigate();
  const { user, logout, isAuthenticated, updateUser, deleteAccount } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    gender: user?.gender || '',
    dob: user?.dob || '',
    address: user?.address || '',
    city: user?.city || '',
    country: user?.country || '',
    travelInterests: user?.travelInterests?.join(', ') || '',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  useEffect(()=>{
    if(user && !isEditing) setFormData(prev=>({...prev,...Object.fromEntries(Object.keys(prev).filter(k=>typeof user[k]==='string').map(k=>[k,user[k]])),travelInterests:user.travelInterests?.join(', ')||''}))
  },[user,isEditing])
  if (!isAuthenticated || !user) {
    return null;
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveProfile = async () => {
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const updateData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        gender: formData.gender,
        dob: formData.dob,
        address: formData.address,
        city: formData.city,
        country: formData.country,
        travelInterests: formData.travelInterests.split(',').map(i => i.trim()),
      };

      const response = await userApi.updateProfile(updateData);
      if (response.success) {
        setSuccess('Profile updated successfully!');
        updateUser(response.data || updateData);
        setIsEditing(false);
        setTimeout(() => setSuccess(''), 3000);
      } else setError(response.error || 'Could not save profile.');
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const uploadPhoto=async(e:React.ChangeEvent<HTMLInputElement>)=>{
    const image=e.target.files?.[0]
    if(!image)return
    e.target.value=''
    setError('');setSuccess('');setIsLoading(true)
    try{
      if(!/^image\/(jpeg|png|webp)$/.test(image.type)||image.size>10*1024*1024)throw Error('Choose a JPEG, PNG or WebP photo up to 10 MB.')
      const bitmap=await createImageBitmap(image)
      const size=Math.min(bitmap.height,bitmap.width)
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=192
      canvas.getContext('2d')!.drawImage(bitmap,(bitmap.width-size)/2,(bitmap.height-size)/2,size,size,0,0,192,192)
      bitmap.close()
      const profileImage=canvas.toDataURL('image/jpeg',0.78)
      const result=await userApi.updateProfileImage(profileImage)
      if(!result.success)throw Error(result.error)
      updateUser({profileImage})
      setSuccess('Profile photo saved.')
    }catch(e){setError(e.message||'Unable to save this image.')}
    finally{setIsLoading(false)}
  }
  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await deleteAccount();
      logout();
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to delete account');
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-2">Manage your account settings and preferences</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="rounded-lg bg-teal-50 px-3 py-2 text-sm text-teal-800" onClick={()=>navigate('/saved')}>Saved Trips ({list.items.length})</button>
            {user?.city&&<button className="rounded-lg bg-white px-3 py-2 text-sm text-teal-800" onClick={()=>navigate('/planner?from='+encodeURIComponent(user.city))}>Plan from {user.city}</button>}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
            <AlertCircle size={24} className="text-red-600 flex-shrink-0" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Success Alert */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex gap-3">
            <CheckCircle size={24} className="text-green-600 flex-shrink-0" />
            <p className="text-green-700">{success}</p>
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Profile Header with Avatar */}
          <div className="bg-gradient-to-r from-teal-500 to-blue-500 p-8 text-white">
            <div className="flex flex-wrap items-center gap-6 break-all">
              <div className="relative">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center">
                  {user.profileImage?<img src={user.profileImage} alt="Profile" className="rounded-full w-full h-full object-cover"/>:<User size={48} className="text-teal-600" />}
                </div>
                <input id="profile-image" type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={uploadPhoto}/>
                <button disabled={isLoading} onClick={()=>document.getElementById('profile-image')?.click()} aria-label="Change profile photo" className="absolute bottom-0 right-0 bg-white text-teal-600 p-2 rounded-full shadow-lg hover:bg-gray-100 transition-colors">
                  <Camera size={20} />
                </button>
              </div>
              <div>
                <h2 className="text-3xl font-bold">{formData.name}</h2>
                <p className="text-teal-100 text-sm mt-2">{formData.email}</p>
              </div>
            </div>
          </div>

          {/* Profile Content */}
          <div className="p-8">
            {!isEditing ? (
              // View Mode
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Full Name</label>
                    <p className="text-lg text-gray-900 mt-1">{formData.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 flex items-center gap-2">
                      <Mail size={16} /> Email Address
                    </label>
                    <p className="text-lg text-gray-900 mt-1">{formData.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 flex items-center gap-2">
                      <Phone size={16} /> Phone Number
                    </label>
                    <p className="text-lg text-gray-900 mt-1">{formData.phone || 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Gender</label>
                    <p className="text-lg text-gray-900 mt-1">{formData.gender || 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Date of Birth</label>
                    <p className="text-lg text-gray-900 mt-1">{formData.dob ? new Date(formData.dob).toLocaleDateString() : 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Address</label>
                    <p className="text-lg text-gray-900 mt-1">{formData.address || 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">City</label>
                    <p className="text-lg text-gray-900 mt-1">{formData.city || 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Country</label>
                    <p className="text-lg text-gray-900 mt-1">{formData.country || 'Not provided'}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium text-gray-600">Travel Interests</label>
                    <p className="text-lg text-gray-900 mt-1">{formData.travelInterests || 'Not provided'}</p>
                  </div>
                </div>

                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 rounded-lg transition-colors duration-200"
                >
                  Edit Profile
                </button>
              </div>
            ) : (
              // Edit Mode
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                  <input
                    type="email"
                    name="email" readOnly={!!user.email && !user.id.startsWith('guest_')}
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Enter your phone number"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                  <input
                    type="text"
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    placeholder="e.g., Male, Female, Other"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                  <input
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Enter your address"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      placeholder="City"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                    <input
                      type="text"
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      placeholder="Country"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Travel Interests</label>
                  <input
                    type="text"
                    name="travelInterests"
                    value={formData.travelInterests}
                    onChange={handleInputChange}
                    placeholder="e.g., Adventure, Beach, Food (comma separated)"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleSaveProfile}
                    disabled={isLoading}
                    className="flex-1 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
                  >
                    {isLoading ? <Loader size={20} className="animate-spin" /> : 'Save Changes'}
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    disabled={isLoading}
                    className="flex-1 bg-gray-300 hover:bg-gray-400 disabled:bg-gray-400 text-gray-900 font-semibold py-3 rounded-lg transition-colors duration-200"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Danger Zone */}
          <div className="border-t border-gray-200 p-8 bg-red-50">
            <h3 className="text-lg font-bold text-red-900 mb-4">Danger Zone</h3>
            <p className="text-red-700 mb-4">Delete your profile, rewards, reviews and messages. Close outstanding requests first. De-identified reservation records remain for reconciliation.</p>
            <div className="flex gap-3">
              <button
                onClick={handleDeleteAccount}
                disabled={isLoading}
                className="px-6 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-semibold rounded-lg transition-colors duration-200"
              >
                {isLoading ? 'Deleting...' : 'Delete Account'}
              </button>
              <button
                onClick={handleLogout}
                className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors duration-200 flex items-center gap-2"
              >
                <LogOut size={20} /> Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
