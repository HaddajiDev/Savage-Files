import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import axios from "axios"

const link = process.env.REACT_APP_LINK_USER
const link_files = process.env.REACT_APP_LINK_FILES

export const userRegister = createAsyncThunk("user/signUp", async (user, { rejectWithValue }) => {
  try {
    const result = await axios.post(link + "/send/add-email", user)
    console.log("Registration result:", result)
    return result.data
  } catch (error) {
    return rejectWithValue(error.response.data)
  }
})

export const resendVerificationEmail = createAsyncThunk ("user/resendEmail", async (_, {rejectWithValue}) => {
  try {
    
    const result = await axios.post(link + "/resend/verification", null, { 
      headers: {
        Authorization: getCookie("token"),
      },
     })
    return result.data
  } catch (error) {
    console.error("Error resending verification email:", error)
  }
})

export const userLogin = createAsyncThunk("user/login", async (user, { rejectWithValue }) => {
  try {
    const result = await axios.post(link + "/login", user)
    return result.data
  } catch (error) {
    return rejectWithValue(error.response.data)
  }
})

export const googleAuth = createAsyncThunk("user/google", async (access_token, { rejectWithValue }) => {
  try {
    const result = await axios.post(link + "/google", { access_token })
    return result.data
  } catch (error) {
    return rejectWithValue(error.response?.data || "Google sign-in failed")
  }
})

export const currentUser = createAsyncThunk("user/current", async (_, { rejectWithValue }) => {
  try {
    const result = await axios.get(link + "/current", {
      headers: {
        Authorization: getCookie("token"),
      },
    })
    return result.data
  } catch (error) {
    console.log(error)
    return rejectWithValue(error.response?.data || "Failed to get current user")
  }
})

export const GetUserFiles = createAsyncThunk("user/files", async (userId, { rejectWithValue }) => {
  try {
    const result = await axios.get(link_files + `/all`, {
      headers: { Authorization: getCookie("token") },
    })
    return result.data
  } catch (error) {
    console.log(error)
    return rejectWithValue(error.response?.data || "Failed to get user files")
  }
})

export const uploadFile = createAsyncThunk("user/upload", async ({ userId, file }, { rejectWithValue }) => {
  try {
    const result = await axios.post(link_files + `/upload`, file, {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: getCookie("token"),
      },
    })
    return result.data
  } catch (error) {
    console.log(error)
    return rejectWithValue(error.response?.data || "Failed to upload file")
  }
})

export const GetUserFolders = createAsyncThunk("user/folders", async (userId, { rejectWithValue }) => {
  try {
    const result = await axios.get(link_files + `/folders`, {
      headers: { Authorization: getCookie("token") },
    })
    return result.data
  } catch (error) {
    return rejectWithValue(error.response?.data || "Failed to get folders")
  }
})

export const CreateFolder = createAsyncThunk("user/createFolder", async ({ userId, name }, { rejectWithValue }) => {
  try {
    const result = await axios.post(link_files + `/folders/create`, { userId, name }, {
      headers: { Authorization: getCookie("token") },
    })
    return result.data
  } catch (error) {
    return rejectWithValue(error.response?.data || "Failed to create folder")
  }
})

export const DeleteFolder = createAsyncThunk("user/deleteFolder", async ({ folderId, userId }, { rejectWithValue }) => {
  try {
    const result = await axios.delete(link_files + `/folders/${folderId}`, {
      headers: { Authorization: getCookie("token") },
    })
    return result.data
  } catch (error) {
    return rejectWithValue(error.response?.data || "Failed to delete folder")
  }
})

export const RenameFolder = createAsyncThunk("user/renameFolder", async ({ folderId, userId, name }, { rejectWithValue }) => {
  try {
    const result = await axios.put(link_files + `/folders/rename/${folderId}`, { userId, name }, {
      headers: { Authorization: getCookie("token") },
    })
    return result.data
  } catch (error) {
    return rejectWithValue(error.response?.data || "Failed to rename folder")
  }
})

export const ToggleVisibility = createAsyncThunk("user/toggleVisibility", async ({ fileId, userId }, { rejectWithValue }) => {
  try {
    const result = await axios.put(link_files + `/visibility/${fileId}`, { userId }, {
      headers: { Authorization: getCookie("token") },
    })
    return { fileId, isPublic: result.data.isPublic }
  } catch (error) {
    return rejectWithValue(error.response?.data || "Failed to update visibility")
  }
})

export const MoveFile = createAsyncThunk("user/moveFile", async ({ fileId, userId, folderId }, { rejectWithValue }) => {
  try {
    const result = await axios.put(link_files + `/move/${fileId}`, { userId, folderId }, {
      headers: { Authorization: getCookie("token") },
    })
    return result.data
  } catch (error) {
    return rejectWithValue(error.response?.data || "Failed to move file")
  }
})

export const DeleteFile = createAsyncThunk("user/delete", async ({ fileId, userId }, { rejectWithValue }) => {
  try {
    const result = await axios.delete(link_files + `/delete/${fileId}`, {
      headers: { Authorization: getCookie("token") },
    })
    return result.data
  } catch (error) {
    console.log(error)
    return rejectWithValue(error.response?.data || "Failed to delete file")
  }
})

export const generateApiKey = createAsyncThunk("user/generateApiKey", async (userId, { rejectWithValue }) => {
  try {
    const result = await axios.post(
      `${link}/api-key`,
      null,
      {
        headers: {
          Authorization: getCookie("token"),
        },
      },
    )
    return result.data
  } catch (error) {
    console.error("Generate API key error:", error)
    return rejectWithValue(error.response?.data || "Failed to generate API key")
  }
})

export const getUserApiKey = createAsyncThunk("user/getUserApiKey", async (userId, { rejectWithValue }) => {
  try {
    const result = await axios.get(`${link}/api-key`, {
      headers: {
        Authorization: getCookie("token"),
      },
    })
    return result.data
  } catch (error) {
    console.error("Get API key error:", error)
    return rejectWithValue(error.response?.data || "Failed to fetch API key")
  }
})

export const revokeApiKey = createAsyncThunk("user/revokeApiKey", async (_, { rejectWithValue }) => {
  try {
    const result = await axios.delete(`${link}/api-key`, {
      headers: {
        Authorization: getCookie("token"),
      },
    })
    return result.data
  } catch (error) {
    return rejectWithValue(error.response?.data || "Failed to revoke API key")
  }
})

const authHeaders = () => ({ headers: { Authorization: getCookie("token") } })

export const GetFileShares = createAsyncThunk("user/getFileShares", async (fileId, { rejectWithValue }) => {
  try {
    const result = await axios.get(`${link_files}/shares/${fileId}`, authHeaders())
    return result.data
  } catch (error) {
    return rejectWithValue(error.response?.data || { error: "Couldn't load who has access" })
  }
})

export const ShareFile = createAsyncThunk("user/shareFile", async ({ fileId, emails }, { rejectWithValue }) => {
  try {
    const result = await axios.post(`${link_files}/shares/${fileId}`, { emails }, authHeaders())
    return { fileId, ...result.data }
  } catch (error) {
    return rejectWithValue(error.response?.data || { error: "Couldn't share the file" })
  }
})

export const UnshareFile = createAsyncThunk("user/unshareFile", async ({ fileId, shareId }, { rejectWithValue }) => {
  try {
    const result = await axios.delete(`${link_files}/shares/${fileId}/${shareId}`, authHeaders())
    return { fileId, ...result.data }
  } catch (error) {
    return rejectWithValue(error.response?.data || { error: "Couldn't remove access" })
  }
})

export const GetSharedWithMe = createAsyncThunk("user/getSharedWithMe", async (_, { rejectWithValue }) => {
  try {
    const result = await axios.get(`${link_files}/shared-with-me`, authHeaders())
    return result.data
  } catch (error) {
    return rejectWithValue(error.response?.data || { error: "Couldn't load files shared with you" })
  }
})

export const MarkSharedSeen = createAsyncThunk("user/markSharedSeen", async (_, { rejectWithValue }) => {
  try {
    await axios.post(`${link_files}/shared-with-me/seen`, null, authHeaders())
    return true
  } catch (error) {
    return rejectWithValue(error.response?.data || { error: "Couldn't update" })
  }
})

export const RemoveSharedWithMe = createAsyncThunk("user/removeSharedWithMe", async (shareId, { rejectWithValue }) => {
  try {
    await axios.delete(`${link_files}/shared-with-me/${shareId}`, authHeaders())
    return shareId
  } catch (error) {
    return rejectWithValue(error.response?.data || { error: "Couldn't remove the file" })
  }
})

export const getStorageUsage = createAsyncThunk("user/getStorageUsage", async (userId, { rejectWithValue }) => {
  try {
    const result = await axios.get(`${link_files}/storage`, {
      headers: {
        Authorization: getCookie("token"),
      },
    })
    return result.data
  } catch (error) {
    console.error("Get storage usage error:", error)
    return rejectWithValue(error.response?.data || "Failed to fetch storage usage")
  }
})

// Update password (when user knows old password)
export const updatePassword = createAsyncThunk(
  "user/updatePassword",
  async ({ oldPassword, newPassword }, { rejectWithValue }) => {
    try {
      const token = getCookie("token")
      const result = await axios.put(
        link + "/update-password",
        { oldPassword, newPassword },
        {
          headers: {
            Authorization: token,
          },
        }
      )
      return result.data
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to update password")
    }
  }
)

export const resetPassword = createAsyncThunk(
  "user/resetPassword",
  async (email, { rejectWithValue }) => {
    try {
      const result = await axios.post(link + "/reset-password", { email })
      return result.data
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to send reset email")
    }
  }
)

export const setNewPasswordASY = createAsyncThunk(
  "user/setNewPassword",
  async ({ token, newPassword }, { rejectWithValue }) => {
    try {
      const result = await axios.post(link + "/set-new-password", {
        token,
        newPassword,
      })
      return result.data
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to set new password")
    }
  }
)


export const sendVerifyNewEmail = createAsyncThunk(
  "user/sendVerifyNewEmail",
  async (newEmail, { rejectWithValue }) => {
    try {
      const result = await axios.post(
        link + "/send/verify-new-email",
        { newEmail },
        {
          headers: {
            Authorization: getCookie("token"),
          },
        }
      )
      console.log("Send verify new email result:", result);
      return result.data
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to send verification email")
    }
  }
)

export const verifyNewEmail = createAsyncThunk(
  "user/verifyNewEmail",
  async (token, { rejectWithValue }) => {
    try {
      const result = await axios.get(link + "/verify-new-email", {
        params: { token },
      })
      return result.data
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to verify new email")
    }
  }
)

const initialState = {
  user: null,
  files: null,
  folders: [],
  sharedWithMe: null,
  sharedNeedsConfirmation: false,
  apiKey: null,
  apiKeyPreview: null,
  hasApiKey: false,
  storageUsage: {
    used: 0,
    total: 5368709120,
    fileCount: 0
  },
  error: "",
  status: null,
  loading: false,
}

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    logout(state) {
      eraseCookie("token")
      state.files = null
      state.folders = []
      state.sharedWithMe = null
      state.sharedNeedsConfirmation = false
      state.user = null
      state.apiKey = null
      state.apiKeyPreview = null
      state.hasApiKey = false
      state.storageUsage = {
        used: 0,
        total: 5368709120,
        fileCount: 0
      }
      state.error = ""
      state.status = null
      state.loading = false
    },
    clearFreshApiKey(state) {
      state.apiKey = null
    },
    clearError(state) {
      state.error = ""
    },
    setLoading(state, action) {
      state.loading = action.payload
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(userRegister.pending, (state) => {
        state.status = "pending"
        state.error = ""
        state.loading = true
      })
      .addCase(userRegister.fulfilled, (state, action) => {
        state.status = "succeeded"
        state.user = action.payload.user
        state.loading = false
        setCookie("token", action.payload.token, 7)
      })
      .addCase(userRegister.rejected, (state, action) => {
        state.status = "failed"
        state.error = action.payload?.error || "Registration failed"
        state.loading = false
      })

      .addCase(userLogin.pending, (state) => {
        state.status = "pending"
        state.error = ""
        state.loading = true
      })
      .addCase(userLogin.fulfilled, (state, action) => {
        state.status = "succeeded"
        state.user = action.payload.user
        state.loading = false
        setCookie("token", action.payload.token, 7)
      })
      .addCase(userLogin.rejected, (state, action) => {
        state.status = "failed"
        state.error = action.payload?.error || "Login failed"
        state.loading = false
      })

      .addCase(googleAuth.pending, (state) => {
        state.status = "pending"
        state.error = ""
        state.loading = true
      })
      .addCase(googleAuth.fulfilled, (state, action) => {
        state.status = "succeeded"
        state.user = action.payload.user
        state.loading = false
        setCookie("token", action.payload.token, 7)
      })
      .addCase(googleAuth.rejected, (state, action) => {
        state.status = "failed"
        state.error = action.payload?.error || "Google sign-in failed"
        state.loading = false
      })

      .addCase(currentUser.pending, (state) => {
        state.loading = true
      })
      .addCase(currentUser.fulfilled, (state, action) => {
        state.user = action.payload?.user || null
        state.loading = false
      })
      .addCase(currentUser.rejected, (state, action) => {
        state.error = action.payload || "Failed to get current user"
        state.loading = false
      })

      .addCase(GetUserFiles.pending, (state) => {
        state.status = "pending"
        state.loading = true
      })
      .addCase(GetUserFiles.fulfilled, (state, action) => {
        state.files = action.payload?.files || []
        state.status = "succeeded"
        state.loading = false
      })
      .addCase(GetUserFiles.rejected, (state, action) => {
        state.status = "failed"
        state.error = action.payload || "Failed to load files"
        state.loading = false
      })

      .addCase(uploadFile.pending, (state) => {
        state.status = "uploading"
        state.loading = true
      })
      .addCase(uploadFile.fulfilled, (state) => {
        state.status = "succeeded"
        state.loading = false
      })
      .addCase(uploadFile.rejected, (state, action) => {
        state.status = "failed"
        state.error = action.payload || "Upload failed"
        state.loading = false
      })

      .addCase(DeleteFile.pending, (state) => {
        state.status = "deleting"
        state.loading = true
      })
      .addCase(DeleteFile.fulfilled, (state) => {
        state.status = "succeeded"
        state.loading = false
      })
      .addCase(DeleteFile.rejected, (state, action) => {
        state.status = "failed"
        state.error = action.payload || "Delete failed"
        state.loading = false
      })

      // API Key cases
      .addCase(generateApiKey.pending, (state) => {
        state.loading = true
        state.error = ""
      })
      .addCase(generateApiKey.fulfilled, (state, action) => {
        state.apiKey = action.payload.apiKey
        state.apiKeyPreview = action.payload.preview || null
        state.hasApiKey = true
        state.loading = false
        state.status = "succeeded"
      })
      .addCase(generateApiKey.rejected, (state, action) => {
        state.error = action.payload?.error || "Failed to generate API key"
        state.loading = false
        state.status = "failed"
      })



      .addCase(getUserApiKey.pending, (state) => {
        state.loading = true
        state.error = ""
      })
      .addCase(getUserApiKey.fulfilled, (state, action) => {
        state.apiKeyPreview = action.payload.preview || null
        state.hasApiKey = !!action.payload.hasKey
        state.loading = false
      })
      .addCase(getUserApiKey.rejected, (state, action) => {
        state.error = action.payload?.error || "Failed to fetch API key"
        state.loading = false
      })



      .addCase(getStorageUsage.pending, (state) => {
        state.loading = true
        state.error = ""
      })
      .addCase(getStorageUsage.fulfilled, (state, action) => {
        state.storageUsage = {
          used: action.payload.used || 0,
          total: action.payload.total || 5368709120,
          fileCount: action.payload.fileCount || 0
        }
        state.loading = false
      })
      .addCase(getStorageUsage.rejected, (state, action) => {
        state.error = action.payload?.error || "Failed to fetch storage usage"
        state.loading = false
      })


      .addCase(resendVerificationEmail.pending, (state) => {
        state.status = "pending"
        state.loading = true
      })
      .addCase(resendVerificationEmail.fulfilled, (state, action) => {
        state.status = action.payload?.message || "Verification email resent"
        state.loading = false
      })
      .addCase(resendVerificationEmail.rejected, (state, action) => {
        state.status = "failed"
        state.error = action.payload?.error || "Failed to resend verification email"
        state.loading = false
      })


      .addCase(updatePassword.pending, (state) => {
        state.status = "pending"
        state.loading = true
      })
      .addCase(updatePassword.fulfilled, (state, action) => {
        state.status = "succeeded"
        if (action.payload?.user) state.user = action.payload.user
        state.loading = false
      })
      .addCase(updatePassword.rejected, (state) => {
        state.status = "failed"
        state.loading = false
      })

      .addCase(revokeApiKey.fulfilled, (state) => {
        state.apiKey = null
        state.apiKeyPreview = null
        state.hasApiKey = false
      })



      .addCase(resetPassword.pending, (state) => {
        state.status = "pending"
        state.error = ""
        state.loading = true
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.status = "succeeded"
        state.loading = false
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.status = "failed"
        state.error = action.payload?.error || "Failed to send reset email"
        state.loading = false
      })



      .addCase(setNewPasswordASY.pending, (state) => {
        state.status = "pending"
        state.error = ""
        state.loading = true
      })
      .addCase(setNewPasswordASY.fulfilled, (state, action) => {
        state.status = "succeeded"
        state.error = action.payload?.message || "Password has been reset successfully"
        state.loading = false
      })
      .addCase(setNewPasswordASY.rejected, (state, action) => {
        state.status = "failed"
        state.error = action.payload?.error || "Failed to set new password"
        state.loading = false
      })


      .addCase(sendVerifyNewEmail.pending, (state) => {
        state.status = "pending"
        state.loading = true
      })
      .addCase(sendVerifyNewEmail.fulfilled, (state, action) => {
        state.status = "succeeded"
        state.loading = false
      })
      .addCase(sendVerifyNewEmail.rejected, (state) => {
        state.status = "failed"
        state.loading = false
      })


      .addCase(verifyNewEmail.pending, (state) => {
        state.status = "pending"
        state.error = ""
        state.loading = true
      })
      .addCase(verifyNewEmail.fulfilled, (state, action) => {
        state.status = "succeeded"
        state.loading = false     
      })
      .addCase(verifyNewEmail.rejected, (state, action) => {
        state.status = "failed"
        state.error = action.payload?.error || "Failed to verify new email"
        state.loading = false
      })

      .addCase(ToggleVisibility.fulfilled, (state, action) => {
        if (state.files) {
          const file = state.files.find(f => String(f.ID) === String(action.payload.fileId))
          if (file) file.isPublic = action.payload.isPublic
        }
      })

      .addCase(GetSharedWithMe.fulfilled, (state, action) => {
        state.sharedWithMe = action.payload?.files || []
        state.sharedNeedsConfirmation = !!action.payload?.needsConfirmation
      })
      .addCase(GetSharedWithMe.rejected, (state) => {
        if (state.sharedWithMe === null) state.sharedWithMe = []
      })
      .addCase(MarkSharedSeen.fulfilled, (state) => {
        if (state.sharedWithMe) state.sharedWithMe.forEach((f) => { f.isNew = false })
      })
      .addCase(RemoveSharedWithMe.fulfilled, (state, action) => {
        if (state.sharedWithMe) state.sharedWithMe = state.sharedWithMe.filter((f) => f.shareId !== action.payload)
      })
      .addCase(ShareFile.fulfilled, (state, action) => {
        const file = state.files?.find((f) => String(f.ID) === String(action.payload.fileId))
        if (file) file.sharedWith = action.payload.shares?.length || 0
      })
      .addCase(UnshareFile.fulfilled, (state, action) => {
        const file = state.files?.find((f) => String(f.ID) === String(action.payload.fileId))
        if (file) file.sharedWith = action.payload.shares?.length || 0
      })

      .addCase(GetUserFolders.fulfilled, (state, action) => {
        state.folders = action.payload?.folders || []
      })
      .addCase(CreateFolder.fulfilled, (state, action) => {
        if (action.payload?.folder) {
          state.folders = [action.payload.folder, ...state.folders]
        }
      })
      .addCase(DeleteFolder.fulfilled, (state, action) => {
        // folders refreshed on page after delete
      })
      .addCase(RenameFolder.fulfilled, (state, action) => {
        if (action.payload?.folder) {
          const idx = state.folders.findIndex(f => f._id === action.payload.folder._id)
          if (idx !== -1) state.folders[idx] = action.payload.folder
        }
      });


  },
})

export function getCookie(cname) {
  const name = cname + "="
  const decodedCookie = decodeURIComponent(document.cookie)
  const ca = decodedCookie.split(";")
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i]
    while (c.charAt(0) == " ") {
      c = c.substring(1)
    }
    if (c.indexOf(name) == 0) {
      return c.substring(name.length, c.length)
    }
  }
  return ""
}

function eraseCookie(name) {
  document.cookie = name + "=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;"
}

function setCookie(cname, cvalue, exdays) {
  const d = new Date()
  d.setTime(d.getTime() + exdays * 24 * 60 * 60 * 1000)
  const expires = "expires=" + d.toUTCString()
  document.cookie = cname + "=" + cvalue + ";" + expires + ";path=/"
}

export const { logout, clearError, setLoading, clearFreshApiKey } = userSlice.actions

export default userSlice.reducer