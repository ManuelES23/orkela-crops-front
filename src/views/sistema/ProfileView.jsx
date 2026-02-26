import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  Building2,
  Briefcase,
  Calendar,
  Camera,
  Save,
  Lock,
  Bell,
  Palmtree,
  Clock,
  ChevronLeft,
  Check,
  X,
  AlertCircle,
  Loader2,
  FileText,
  CalendarDays,
  CalendarCheck,
  Send,
} from "lucide-react";
import { useAlert } from "../../contexts/AlertContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { useProfile, usePrivateChannel } from "../../hooks/sistema";
import { LoadingScreen, Button, Badge, Card } from "../../components/sistema";

/**
 * Vista de Perfil del Usuario
 * Permite ver/editar información personal, solicitar vacaciones y ver notificaciones
 */
const ProfileView = () => {
  const navigate = useNavigate();
  const alert = useAlert();
  const { confirmDelete } = useConfirm();
  const fileInputRef = useRef(null);

  const {
    profile,
    loading,
    loadProfile,
    updateProfile,
    changePassword,
    requestVacation,
    cancelVacationRequest,
  } = useProfile();

  // Estado de pestañas
  const [activeTab, setActiveTab] = useState("info");

  // Estado de edición
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
  });
  const [newPhoto, setNewPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  // Estado de cambio de contraseña
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    password: "",
    passwordConfirmation: "",
  });
  const [changingPassword, setChangingPassword] = useState(false);

  // Estado de solicitud de vacaciones
  const [vacationForm, setVacationForm] = useState({
    startDate: "",
    endDate: "",
    reason: "",
  });
  const [requestingVacation, setRequestingVacation] = useState(false);

  // Cargar perfil al montar
  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // Escuchar eventos de vacaciones del empleado (bidireccional con RH)
  const employeeId = profile?.employee?.id;
  usePrivateChannel(employeeId ? `employee.${employeeId}.vacations` : null, {
    "vacation-request.updated": (event) => {
      console.log("📬 Evento de vacaciones recibido en perfil:", event);
      // Recargar perfil cuando cambia el estado de una solicitud
      loadProfile();

      const messages = {
        approved: "¡Tus vacaciones han sido aprobadas!",
        rejected: "Tu solicitud de vacaciones fue rechazada",
        cancelled: "La solicitud de vacaciones fue cancelada",
      };

      if (event.action && messages[event.action]) {
        if (event.action === "approved") {
          alert.success(messages[event.action]);
        } else if (event.action === "rejected") {
          alert.warning(messages[event.action]);
        } else {
          alert.info(messages[event.action]);
        }
      }
    },
  });

  // Inicializar form cuando se carga el perfil
  useEffect(() => {
    if (profile?.user) {
      setFormData({
        name: profile.user.name || "",
        phone: profile.user.phone || "",
      });
    }
  }, [profile]);

  // Manejar selección de foto
  const handlePhotoSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Guardar cambios de perfil
  const handleSaveProfile = async () => {
    try {
      const data = new FormData();
      data.append("name", formData.name);
      if (formData.phone) data.append("phone", formData.phone);
      if (newPhoto) data.append("photo", newPhoto);

      await updateProfile(data);
      alert.success("Perfil actualizado correctamente");
      setNewPhoto(null);
    } catch (error) {
      alert.error("Error al actualizar el perfil");
    }
  };

  // Cambiar contraseña
  const handleChangePassword = async () => {
    if (passwordForm.password !== passwordForm.passwordConfirmation) {
      alert.error("Las contraseñas no coinciden");
      return;
    }

    if (passwordForm.password.length < 8) {
      alert.error("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    setChangingPassword(true);
    try {
      await changePassword(passwordForm);
      setPasswordForm({
        currentPassword: "",
        password: "",
        passwordConfirmation: "",
      });
    } catch (err) {
      // Error manejado en hook
    } finally {
      setChangingPassword(false);
    }
  };

  // Solicitar vacaciones
  const handleRequestVacation = async () => {
    if (!vacationForm.startDate || !vacationForm.endDate) {
      alert.error("Debes seleccionar las fechas de inicio y fin");
      return;
    }

    setRequestingVacation(true);
    try {
      await requestVacation(vacationForm);
      setVacationForm({
        startDate: "",
        endDate: "",
        reason: "",
      });
    } catch (err) {
      // Error manejado en hook
    } finally {
      setRequestingVacation(false);
    }
  };

  // Cancelar solicitud
  const handleCancelRequest = async (requestId) => {
    const confirmed = await confirmDelete(
      "¿Estás seguro de cancelar esta solicitud de vacaciones?",
      "Cancelar Solicitud",
    );
    if (confirmed) {
      await cancelVacationRequest(requestId);
      alert.success("Solicitud cancelada correctamente");
    }
  };

  // Calcular días entre fechas (excluyendo fines de semana)
  const calculateBusinessDays = (start, end) => {
    if (!start || !end) return 0;
    const startDate = new Date(start);
    const endDate = new Date(end);
    let days = 0;
    const current = new Date(startDate);
    while (current <= endDate) {
      const dayOfWeek = current.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) days++;
      current.setDate(current.getDate() + 1);
    }
    return days;
  };

  if (loading && !profile) {
    return <LoadingScreen message='Cargando perfil...' />;
  }

  const userInfo = profile?.user;
  const employeeInfo = profile?.employee;
  const vacationInfo = profile?.vacation;

  // Obtener foto a mostrar
  const displayPhoto = photoPreview || userInfo?.photo || employeeInfo?.photo;

  const tabs = [
    { id: "info", label: "Información", icon: User },
    {
      id: "vacation",
      label: "Vacaciones",
      icon: Palmtree,
      badge: vacationInfo?.pendingCount,
    },
    { id: "security", label: "Seguridad", icon: Lock },
  ];

  return (
    <div className='min-h-screen bg-gray-50'>
      {/* Header */}
      <div className='bg-white border-b border-gray-200 shadow-sm'>
        <div className='max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
          <div className='flex items-center gap-4'>
            <button
              onClick={() => navigate(-1)}
              className='p-2 hover:bg-gray-100 rounded-lg transition-colors'
            >
              <ChevronLeft className='w-5 h-5 text-gray-600' />
            </button>
            <div>
              <h1 className='text-xl sm:text-2xl font-bold text-gray-900'>
                Mi Perfil
              </h1>
              <p className='text-sm text-gray-500'>
                Gestiona tu información personal y preferencias
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className='max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6'>
        {/* Tarjeta de perfil principal */}
        <div className='bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-6'>
          <div className='bg-gradient-to-r from-blue-600 to-blue-700 h-32 relative'>
            {employeeInfo?.enterprise && (
              <div className='absolute top-4 right-4 bg-white/20 backdrop-blur-sm rounded-lg px-3 py-1.5 text-white text-sm flex items-center gap-2'>
                <Building2 className='w-4 h-4' />
                {employeeInfo.enterprise.name}
              </div>
            )}
          </div>

          <div className='px-6 pb-6'>
            <div className='flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-16'>
              {/* Foto de perfil */}
              <div className='relative'>
                <div className='w-32 h-32 rounded-full border-4 border-white bg-gray-200 overflow-hidden shadow-lg'>
                  {displayPhoto ? (
                    <img
                      src={displayPhoto}
                      alt={userInfo?.name}
                      className='w-full h-full object-cover'
                    />
                  ) : (
                    <div className='w-full h-full flex items-center justify-center bg-blue-100'>
                      <User className='w-16 h-16 text-blue-400' />
                    </div>
                  )}
                </div>
                {editing && (
                  <>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className='absolute bottom-0 right-0 p-2 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors'
                    >
                      <Camera className='w-5 h-5' />
                    </button>
                    <input
                      ref={fileInputRef}
                      type='file'
                      accept='image/*'
                      onChange={handlePhotoSelect}
                      className='hidden'
                    />
                  </>
                )}
              </div>

              {/* Información básica */}
              <div className='flex-1 text-center sm:text-left'>
                {editing ? (
                  <input
                    type='text'
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className='text-2xl font-bold text-gray-900 border-b-2 border-blue-500 bg-transparent focus:outline-none w-full sm:w-auto'
                  />
                ) : (
                  <h2 className='text-2xl font-bold text-gray-900'>
                    {userInfo?.name || "Usuario"}
                  </h2>
                )}
                <p className='text-gray-500 flex items-center justify-center sm:justify-start gap-2 mt-1'>
                  <Mail className='w-4 h-4' />
                  {userInfo?.email}
                </p>
                {employeeInfo && (
                  <div className='flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-2'>
                    <Badge variant='primary'>
                      <Briefcase className='w-3 h-3 mr-1' />
                      {employeeInfo.position?.name || "Sin puesto"}
                    </Badge>
                    <Badge variant='secondary'>
                      {employeeInfo.department?.name || "Sin departamento"}
                    </Badge>
                  </div>
                )}
              </div>

              {/* Botón editar/guardar */}
              <div className='flex gap-2'>
                {editing ? (
                  <>
                    <Button
                      variant='ghost'
                      onClick={() => {
                        setEditing(false);
                        setNewPhoto(null);
                        setPhotoPreview(null);
                        setFormData({
                          name: userInfo?.name || "",
                          phone: userInfo?.phone || "",
                        });
                      }}
                    >
                      <X className='w-4 h-4 mr-1' />
                      Cancelar
                    </Button>
                    <Button onClick={handleSaveProfile} disabled={loading}>
                      {loading ? (
                        <Loader2 className='w-4 h-4 mr-1 animate-spin' />
                      ) : (
                        <Save className='w-4 h-4 mr-1' />
                      )}
                      Guardar
                    </Button>
                  </>
                ) : (
                  <Button variant='secondary' onClick={() => setEditing(true)}>
                    Editar Perfil
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className='bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden'>
          <div className='border-b border-gray-200'>
            <nav className='flex -mb-px'>
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <tab.icon className='w-4 h-4' />
                  {tab.label}
                  {tab.badge > 0 && (
                    <span className='ml-1 px-2 py-0.5 text-xs bg-orange-100 text-orange-600 rounded-full'>
                      {tab.badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className='p-6'>
            {/* Tab: Información */}
            {activeTab === "info" && (
              <div className='space-y-6'>
                {/* Información del usuario */}
                <div>
                  <h3 className='text-lg font-semibold text-gray-900 mb-4'>
                    Información de Usuario
                  </h3>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div className='p-4 bg-gray-50 rounded-lg'>
                      <label className='text-xs text-gray-500 uppercase tracking-wider'>
                        Correo electrónico
                      </label>
                      <p className='text-gray-900 font-medium flex items-center gap-2 mt-1'>
                        <Mail className='w-4 h-4 text-gray-400' />
                        {userInfo?.email}
                      </p>
                    </div>
                    <div className='p-4 bg-gray-50 rounded-lg'>
                      <label className='text-xs text-gray-500 uppercase tracking-wider'>
                        Teléfono
                      </label>
                      {editing ? (
                        <input
                          type='tel'
                          value={formData.phone}
                          onChange={(e) =>
                            setFormData({ ...formData, phone: e.target.value })
                          }
                          placeholder='Sin teléfono'
                          className='w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                        />
                      ) : (
                        <p className='text-gray-900 font-medium flex items-center gap-2 mt-1'>
                          <Phone className='w-4 h-4 text-gray-400' />
                          {userInfo?.phone || "No especificado"}
                        </p>
                      )}
                    </div>
                    <div className='p-4 bg-gray-50 rounded-lg'>
                      <label className='text-xs text-gray-500 uppercase tracking-wider'>
                        Rol
                      </label>
                      <p className='text-gray-900 font-medium mt-1'>
                        {userInfo?.role === "admin"
                          ? "Administrador"
                          : "Usuario"}
                      </p>
                    </div>
                    <div className='p-4 bg-gray-50 rounded-lg'>
                      <label className='text-xs text-gray-500 uppercase tracking-wider'>
                        Miembro desde
                      </label>
                      <p className='text-gray-900 font-medium flex items-center gap-2 mt-1'>
                        <Calendar className='w-4 h-4 text-gray-400' />
                        {userInfo?.createdAt
                          ? new Date(userInfo.createdAt).toLocaleDateString(
                              "es-MX",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              },
                            )
                          : "Desconocido"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Información del empleado */}
                {employeeInfo && (
                  <div>
                    <h3 className='text-lg font-semibold text-gray-900 mb-4'>
                      Información Laboral
                    </h3>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                      <div className='p-4 bg-gray-50 rounded-lg'>
                        <label className='text-xs text-gray-500 uppercase tracking-wider'>
                          Número de empleado
                        </label>
                        <p className='text-gray-900 font-medium mt-1'>
                          {employeeInfo.employeeNumber}
                        </p>
                      </div>
                      <div className='p-4 bg-gray-50 rounded-lg'>
                        <label className='text-xs text-gray-500 uppercase tracking-wider'>
                          Fecha de ingreso
                        </label>
                        <p className='text-gray-900 font-medium flex items-center gap-2 mt-1'>
                          <Calendar className='w-4 h-4 text-gray-400' />
                          {employeeInfo.hireDate
                            ? new Date(
                                employeeInfo.hireDate + "T00:00:00",
                              ).toLocaleDateString("es-MX")
                            : "No especificado"}
                        </p>
                      </div>
                      <div className='p-4 bg-gray-50 rounded-lg'>
                        <label className='text-xs text-gray-500 uppercase tracking-wider'>
                          Tipo de contrato
                        </label>
                        <p className='text-gray-900 font-medium mt-1'>
                          {employeeInfo.contractType === "permanent"
                            ? "Indefinido"
                            : employeeInfo.contractType === "temporary"
                              ? "Temporal"
                              : employeeInfo.contractType || "No especificado"}
                        </p>
                      </div>
                      <div className='p-4 bg-gray-50 rounded-lg'>
                        <label className='text-xs text-gray-500 uppercase tracking-wider'>
                          Horario
                        </label>
                        <p className='text-gray-900 font-medium flex items-center gap-2 mt-1'>
                          <Clock className='w-4 h-4 text-gray-400' />
                          {employeeInfo.workSchedule?.name || "No asignado"}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {!employeeInfo && (
                  <div className='text-center py-8 bg-gray-50 rounded-lg'>
                    <AlertCircle className='w-12 h-12 text-gray-400 mx-auto mb-3' />
                    <p className='text-gray-600'>
                      No tienes un perfil de empleado vinculado.
                    </p>
                    <p className='text-sm text-gray-500 mt-1'>
                      Contacta a tu administrador si crees que esto es un error.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Tab: Vacaciones */}
            {activeTab === "vacation" && (
              <div className='space-y-6'>
                {employeeInfo ? (
                  <>
                    {/* Info de antigüedad */}
                    {vacationInfo?.balance && (
                      <div className='bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-5 text-white'>
                        <div className='flex items-center justify-between flex-wrap gap-4'>
                          <div>
                            <p className='text-indigo-100 text-sm'>
                              Antigüedad
                            </p>
                            <p className='text-2xl font-bold'>
                              {vacationInfo.balance.seniority ||
                                `${vacationInfo.balance.yearsOfService || 0} año(s)`}
                            </p>
                          </div>
                          <div className='text-right'>
                            <p className='text-indigo-100 text-sm'>
                              Fecha de ingreso
                            </p>
                            <p className='font-semibold'>
                              {vacationInfo.balance.hireDate
                                ? new Date(
                                    vacationInfo.balance.hireDate + "T00:00:00",
                                  ).toLocaleDateString("es-MX", {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  })
                                : "No registrada"}
                            </p>
                          </div>
                          {vacationInfo.balance.nextAnniversary && (
                            <div className='text-right'>
                              <p className='text-indigo-100 text-sm'>
                                Próximo aniversario
                              </p>
                              <p className='font-semibold'>
                                {new Date(
                                  vacationInfo.balance.nextAnniversary +
                                    "T00:00:00",
                                ).toLocaleDateString("es-MX", {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Balance de vacaciones */}
                    <div>
                      <h3 className='text-lg font-semibold text-gray-900 mb-4'>
                        Balance de Vacaciones {new Date().getFullYear()}
                      </h3>
                      {vacationInfo?.balance ? (
                        <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                          <div className='p-4 bg-blue-50 rounded-xl text-center'>
                            <p className='text-3xl font-bold text-blue-600'>
                              {vacationInfo.balance.accumulatedDays || 0}
                            </p>
                            <p className='text-sm text-blue-700'>
                              Días totales (LFT)
                            </p>
                          </div>
                          <div
                            className={`p-4 rounded-xl text-center ${
                              (vacationInfo.balance.availableDays || 0) < 0
                                ? "bg-red-50"
                                : "bg-green-50"
                            }`}
                          >
                            <p
                              className={`text-3xl font-bold ${
                                (vacationInfo.balance.availableDays || 0) < 0
                                  ? "text-red-600"
                                  : "text-green-600"
                              }`}
                            >
                              {vacationInfo.balance.availableDays || 0}
                            </p>
                            <p
                              className={`text-sm ${
                                (vacationInfo.balance.availableDays || 0) < 0
                                  ? "text-red-700"
                                  : "text-green-700"
                              }`}
                            >
                              Disponibles
                            </p>
                          </div>
                          <div className='p-4 bg-orange-50 rounded-xl text-center'>
                            <p className='text-3xl font-bold text-orange-600'>
                              {vacationInfo.balance.pendingDays || 0}
                            </p>
                            <p className='text-sm text-orange-700'>
                              Pendientes
                            </p>
                          </div>
                          <div className='p-4 bg-gray-50 rounded-xl text-center'>
                            <p className='text-3xl font-bold text-gray-600'>
                              {vacationInfo.balance.usedDays || 0}
                            </p>
                            <p className='text-sm text-gray-700'>Utilizados</p>
                          </div>
                        </div>
                      ) : (
                        <div className='text-center py-6 bg-yellow-50 rounded-lg'>
                          <AlertCircle className='w-8 h-8 text-yellow-500 mx-auto mb-2' />
                          <p className='text-yellow-700'>
                            No tienes un balance de vacaciones configurado para
                            este año.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Formulario de solicitud */}
                    <div>
                      <h3 className='text-lg font-semibold text-gray-900 mb-4'>
                        Solicitar Vacaciones
                      </h3>

                      {/* Fechas bloqueadas */}
                      {vacationInfo?.blockedDates?.length > 0 && (
                        <div className='mb-4 p-4 bg-amber-50 border border-amber-200 rounded-lg'>
                          <div className='flex items-start gap-2'>
                            <AlertCircle className='w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5' />
                            <div>
                              <p className='font-medium text-amber-800'>
                                Fechas no disponibles:
                              </p>
                              <ul className='mt-2 space-y-1'>
                                {vacationInfo.blockedDates.map((block, idx) => (
                                  <li
                                    key={idx}
                                    className='text-sm text-amber-700 flex items-center gap-2'
                                  >
                                    <span
                                      className={`inline-block w-2 h-2 rounded-full ${
                                        block.status === "approved"
                                          ? "bg-green-500"
                                          : "bg-yellow-500"
                                      }`}
                                    ></span>
                                    {new Date(
                                      block.startDate + "T00:00:00",
                                    ).toLocaleDateString("es-MX", {
                                      day: "numeric",
                                      month: "short",
                                    })}
                                    {" - "}
                                    {new Date(
                                      block.endDate + "T00:00:00",
                                    ).toLocaleDateString("es-MX", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                    <span
                                      className={`text-xs px-2 py-0.5 rounded-full ${
                                        block.status === "approved"
                                          ? "bg-green-100 text-green-700"
                                          : "bg-yellow-100 text-yellow-700"
                                      }`}
                                    >
                                      {block.status === "approved"
                                        ? "Aprobadas"
                                        : "Pendiente"}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className='bg-gray-50 rounded-xl p-6'>
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-4'>
                          <div>
                            <label className='block text-sm font-medium text-gray-700 mb-1'>
                              Fecha de inicio
                            </label>
                            <input
                              type='date'
                              value={vacationForm.startDate}
                              onChange={(e) =>
                                setVacationForm({
                                  ...vacationForm,
                                  startDate: e.target.value,
                                })
                              }
                              min={new Date().toISOString().split("T")[0]}
                              className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                            />
                          </div>
                          <div>
                            <label className='block text-sm font-medium text-gray-700 mb-1'>
                              Fecha de fin
                            </label>
                            <input
                              type='date'
                              value={vacationForm.endDate}
                              onChange={(e) =>
                                setVacationForm({
                                  ...vacationForm,
                                  endDate: e.target.value,
                                })
                              }
                              min={
                                vacationForm.startDate ||
                                new Date().toISOString().split("T")[0]
                              }
                              className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                            />
                          </div>
                        </div>

                        {vacationForm.startDate && vacationForm.endDate && (
                          <div className='mb-4 p-3 bg-blue-100 rounded-lg flex items-center gap-2'>
                            <CalendarDays className='w-5 h-5 text-blue-600' />
                            <span className='text-blue-700 font-medium'>
                              {calculateBusinessDays(
                                vacationForm.startDate,
                                vacationForm.endDate,
                              )}{" "}
                              días hábiles
                            </span>
                          </div>
                        )}

                        <div className='mb-4'>
                          <label className='block text-sm font-medium text-gray-700 mb-1'>
                            Motivo (opcional)
                          </label>
                          <textarea
                            value={vacationForm.reason}
                            onChange={(e) =>
                              setVacationForm({
                                ...vacationForm,
                                reason: e.target.value,
                              })
                            }
                            rows={3}
                            placeholder='Describe el motivo de tus vacaciones...'
                            className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none'
                          />
                        </div>

                        <Button
                          onClick={handleRequestVacation}
                          disabled={
                            requestingVacation ||
                            !vacationForm.startDate ||
                            !vacationForm.endDate
                          }
                          className='w-full sm:w-auto'
                        >
                          {requestingVacation ? (
                            <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                          ) : (
                            <Send className='w-4 h-4 mr-2' />
                          )}
                          Enviar Solicitud
                        </Button>
                      </div>
                    </div>

                    {/* Historial de solicitudes */}
                    <div>
                      <h3 className='text-lg font-semibold text-gray-900 mb-4'>
                        Mis Solicitudes
                      </h3>
                      {vacationInfo?.requests?.length > 0 ? (
                        <div className='space-y-3'>
                          {vacationInfo.requests.map((request) => (
                            <div
                              key={request.id}
                              className='flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition-shadow'
                            >
                              <div className='flex items-center gap-4'>
                                <div
                                  className={`p-2 rounded-lg ${
                                    request.status === "approved"
                                      ? "bg-green-100"
                                      : request.status === "pending"
                                        ? "bg-orange-100"
                                        : request.status === "rejected"
                                          ? "bg-red-100"
                                          : "bg-gray-100"
                                  }`}
                                >
                                  {request.status === "approved" ? (
                                    <CalendarCheck className='w-5 h-5 text-green-600' />
                                  ) : request.status === "pending" ? (
                                    <Clock className='w-5 h-5 text-orange-600' />
                                  ) : (
                                    <X className='w-5 h-5 text-red-600' />
                                  )}
                                </div>
                                <div>
                                  <p className='font-medium text-gray-900'>
                                    {new Date(
                                      request.startDate,
                                    ).toLocaleDateString("es-MX")}{" "}
                                    -{" "}
                                    {new Date(
                                      request.endDate,
                                    ).toLocaleDateString("es-MX")}
                                  </p>
                                  <p className='text-sm text-gray-500'>
                                    {request.daysRequested} días •{" "}
                                    <span
                                      className={
                                        request.status === "approved"
                                          ? "text-green-600"
                                          : request.status === "pending"
                                            ? "text-orange-600"
                                            : "text-red-600"
                                      }
                                    >
                                      {request.status === "approved"
                                        ? "Aprobada"
                                        : request.status === "pending"
                                          ? "Pendiente"
                                          : request.status === "rejected"
                                            ? "Rechazada"
                                            : "Cancelada"}
                                    </span>
                                  </p>
                                </div>
                              </div>
                              {request.status === "pending" && (
                                <Button
                                  variant='ghost'
                                  size='sm'
                                  onClick={() =>
                                    handleCancelRequest(request.id)
                                  }
                                  className='text-red-600 hover:text-red-700 hover:bg-red-50'
                                >
                                  Cancelar
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className='text-center py-8 bg-gray-50 rounded-lg'>
                          <FileText className='w-12 h-12 text-gray-400 mx-auto mb-3' />
                          <p className='text-gray-600'>
                            No tienes solicitudes de vacaciones.
                          </p>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className='text-center py-12 bg-gray-50 rounded-lg'>
                    <Palmtree className='w-16 h-16 text-gray-400 mx-auto mb-4' />
                    <p className='text-gray-600 text-lg'>
                      No puedes solicitar vacaciones sin un perfil de empleado
                      vinculado.
                    </p>
                    <p className='text-sm text-gray-500 mt-2'>
                      Contacta a tu administrador para vincular tu cuenta.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Tab: Seguridad */}
            {activeTab === "security" && (
              <div className='space-y-6'>
                <div>
                  <h3 className='text-lg font-semibold text-gray-900 mb-4'>
                    Cambiar Contraseña
                  </h3>
                  <div className='max-w-md'>
                    <div className='space-y-4'>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 mb-1'>
                          Contraseña actual
                        </label>
                        <input
                          type='password'
                          value={passwordForm.currentPassword}
                          onChange={(e) =>
                            setPasswordForm({
                              ...passwordForm,
                              currentPassword: e.target.value,
                            })
                          }
                          className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                        />
                      </div>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 mb-1'>
                          Nueva contraseña
                        </label>
                        <input
                          type='password'
                          value={passwordForm.password}
                          onChange={(e) =>
                            setPasswordForm({
                              ...passwordForm,
                              password: e.target.value,
                            })
                          }
                          className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                        />
                        <p className='text-xs text-gray-500 mt-1'>
                          Mínimo 8 caracteres
                        </p>
                      </div>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 mb-1'>
                          Confirmar nueva contraseña
                        </label>
                        <input
                          type='password'
                          value={passwordForm.passwordConfirmation}
                          onChange={(e) =>
                            setPasswordForm({
                              ...passwordForm,
                              passwordConfirmation: e.target.value,
                            })
                          }
                          className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                        />
                      </div>
                      <Button
                        onClick={handleChangePassword}
                        disabled={
                          changingPassword ||
                          !passwordForm.currentPassword ||
                          !passwordForm.password ||
                          !passwordForm.passwordConfirmation
                        }
                      >
                        {changingPassword ? (
                          <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                        ) : (
                          <Lock className='w-4 h-4 mr-2' />
                        )}
                        Actualizar Contraseña
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
