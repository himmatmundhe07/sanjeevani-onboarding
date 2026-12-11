import { axiosClient } from './axiosClient';
import { authApi } from './auth.api';
import { getSocket } from './socketClient';

type FilterMap = Record<string, unknown>;

class QueryBuilder {
  private collection: string;
  private filters: FilterMap = {};
  private sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  private limitVal = 100;
  private mode: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private payloadData: unknown = null;
  private isSingle = false;
  private isCount = false;

  constructor(collection: string) {
    this.collection = collection;
  }

  select(_cols = '*', opts?: { count?: string; head?: boolean }) {
    if (opts?.count) this.isCount = true;
    return this;
  }

  insert(payload: unknown) {
    this.mode = 'insert';
    this.payloadData = payload;
    return this;
  }

  upsert(payload: unknown) {
    this.mode = 'insert';
    this.payloadData = payload;
    return this;
  }

  update(payload: Record<string, unknown>) {
    this.mode = 'update';
    this.payloadData = payload;
    return this;
  }

  delete() {
    this.mode = 'delete';
    return this;
  }

  eq(field: string, value: unknown) {
    this.filters[field] = value;
    return this;
  }

  neq(field: string, value: unknown) {
    this.filters[field] = { $ne: value };
    return this;
  }

  in(field: string, values: unknown[]) {
    this.filters[field] = { $in: values };
    return this;
  }

  ilike(field: string, pattern: string) {
    const clean = pattern.replace(/%/g, '');
    this.filters[field] = { $regex: clean, $options: 'i' };
    return this;
  }

  or(_expr: string) {
    return this;
  }

  order(field: string, opts?: { ascending?: boolean }) {
    this.sortObj = { [field]: opts?.ascending ? 1 : -1 };
    return this;
  }

  limit(n: number) {
    this.limitVal = n;
    return this;
  }

  single() {
    this.isSingle = true;
    return this.execute();
  }

  maybeSingle() {
    this.isSingle = true;
    return this.execute();
  }

  then<TResult1 = { data: any; error: any; count?: number }, TResult2 = never>(
    onfulfilled?: ((value: { data: any; error: any; count?: number }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }

  private async execute(): Promise<{ data: any; error: any; count?: number }> {
    try {
      if (this.mode === 'insert') {
        const res = await axiosClient.post(`/data/${this.collection}/insert`, {
          payload: this.payloadData,
        });
        const data = this.isSingle && Array.isArray(res.data?.data) ? res.data.data[0] : res.data?.data;
        return { data, error: null };
      }

      if (this.mode === 'update') {
        const res = await axiosClient.patch(`/data/${this.collection}/update`, {
          filters: this.filters,
          payload: this.payloadData,
        });
        return { data: res.data?.data, error: null };
      }

      if (this.mode === 'delete') {
        const res = await axiosClient.post(`/data/${this.collection}/delete`, {
          filters: this.filters,
        });
        return { data: res.data?.data, error: null };
      }

      const res = await axiosClient.post(`/data/${this.collection}/query`, {
        filters: this.filters,
        sort: this.sortObj,
        limit: this.limitVal,
        single: this.isSingle,
      });
      const data = res.data?.data ?? null;
      return {
        data,
        error: null,
        ...(this.isCount ? { count: Array.isArray(data) ? data.length : data ? 1 : 0 } : {}),
      };
    } catch (err: any) {
      return {
        data: null,
        error: { message: err?.response?.data?.message || err?.message || 'Request failed' },
      };
    }
  }
}

export const apiClient = {
  auth: {
    async getUser() {
      const token = localStorage.getItem('sanjeevani_access_token');
      if (!token) return { data: { user: null }, error: null };
      try {
        const res = await authApi.me();
        return { data: { user: res?.data?.user ?? null }, error: null };
      } catch (err: any) {
        return { data: { user: null }, error: { message: err?.message || 'Unauthorized' } };
      }
    },
    async getSession() {
      const { data } = await this.getUser();
      const token = localStorage.getItem('sanjeevani_access_token');
      return {
        data: { session: data.user && token ? { access_token: token, user: data.user } : null },
        error: null,
      };
    },
    async signInWithPassword({ email, password }: { email: string; password: string }) {
      try {
        const res = await authApi.login({ email, password });
        const token = res?.data?.accessToken;
        if (token) localStorage.setItem('sanjeevani_access_token', token);
        return { data: { user: res?.data?.user ?? null, session: { access_token: token } }, error: null };
      } catch (err: any) {
        return {
          data: { user: null, session: null },
          error: { message: err?.response?.data?.message || err?.message || 'Login failed' },
        };
      }
    },
    async signUp({ email, password, options }: { email: string; password: string; options?: any }) {
      try {
        const res = await authApi.register({
          email,
          password,
          role: options?.data?.role || 'patient',
          fullName: options?.data?.full_name,
          phone: options?.data?.phone,
        });
        const token = res?.data?.accessToken;
        if (token) localStorage.setItem('sanjeevani_access_token', token);
        return { data: { user: res?.data?.user ?? null, session: { access_token: token } }, error: null };
      } catch (err: any) {
        return {
          data: { user: null, session: null },
          error: { message: err?.response?.data?.message || err?.message || 'Signup failed' },
        };
      }
    },
    async signOut() {
      try {
        await authApi.logout();
      } catch {
        // ignore network errors on logout
      } finally {
        localStorage.removeItem('sanjeevani_access_token');
      }
      return { error: null };
    },
    async resetPasswordForEmail(_email: string, _opts?: any) {
      return { data: {}, error: null };
    },
    async updateUser(_payload: Record<string, unknown>) {
      return { data: { user: null }, error: null };
    },
    onAuthStateChange(_cb: (event: string, session: any) => void) {
      return { data: { subscription: { unsubscribe: () => {} } } };
    },
  },
  from(collection: string) {
    return new QueryBuilder(collection);
  },
  rpc(_fn: string, _args?: Record<string, unknown>) {
    return Promise.resolve({ data: true, error: null });
  },
  functions: {
    async invoke(name: string, options?: { body?: Record<string, unknown> }) {
      try {
        if (name === 'create-auth-user') {
          const body = options?.body || {};
          const res = await authApi.register({
            email: body.email,
            password: body.password,
            ...(typeof body.metadata === 'object' && body.metadata ? (body.metadata as Record<string, unknown>) : {}),
          });
          return { data: res?.data, error: null };
        }
        return { data: null, error: null };
      } catch (err: any) {
        return { data: null, error: { message: err?.response?.data?.message || err?.message || 'Function error' } };
      }
    },
  },
  storage: {
    from(_bucket: string) {
      return {
        async upload(path: string, file: File) {
          const formData = new FormData();
          formData.append('file', file);
          formData.append('title', path);
          try {
            const res = await axiosClient.post('/patients/me/reports', formData, {
              headers: { 'Content-Type': 'multipart/form-data' },
            });
            return { data: { path: res.data?.data?.fileUrl || path }, error: null };
          } catch (err: any) {
            return { data: null, error: { message: err?.message || 'Upload failed' } };
          }
        },
        getPublicUrl(path: string) {
          const base = (import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000').replace(/\/$/, '');
          return { data: { publicUrl: path.startsWith('http') ? path : `${base}${path.startsWith('/') ? '' : '/'}${path}` } };
        },
      };
    },
  },
  channel(_name: string) {
    const sock = getSocket();
    const ch = {
      on(_event: string, _filter: unknown, cb: (payload: any) => void) {
        sock.on('notification:new', (data) => cb({ new: data }));
        return ch;
      },
      subscribe() {
        return ch;
      },
    };
    return ch;
  },
  removeChannel(_ch: unknown) {
    return Promise.resolve('ok');
  },
};
