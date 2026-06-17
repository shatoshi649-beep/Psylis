import { collection, getDocs, doc, setDoc, deleteDoc, query, orderBy, getDocFromServer } from 'firebase/firestore';
import { db } from './firebase.ts';
import { CardTransaction } from '../types.ts';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function validateConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

export async function getFirestoreTransactions(): Promise<CardTransaction[]> {
  const collectionName = 'transactions';
  try {
    const q = query(collection(db, collectionName), orderBy('timestamp', 'desc'));
    const snapshot = await getDocs(q);
    const txs: CardTransaction[] = [];
    snapshot.forEach((doc) => {
      txs.push({ ...doc.data() as CardTransaction, id: doc.id });
    });
    return txs;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, collectionName);
    return [];
  }
}

export async function saveFirestoreTransaction(tx: CardTransaction): Promise<void> {
  const collectionName = 'transactions';
  try {
    const docRef = doc(db, collectionName, tx.id);
    await setDoc(docRef, tx);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${collectionName}/${tx.id}`);
  }
}

export async function deleteFirestoreTransaction(id: string): Promise<void> {
  const collectionName = 'transactions';
  try {
    const docRef = doc(db, collectionName, id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${id}`);
  }
}
