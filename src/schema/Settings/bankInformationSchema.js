import * as yup from 'yup';
import bankData from '../../components/Settings/BankItems.json';

export const bankInformationSchema = yup.object().shape({
  bank_name: yup
  .string()
  .required('Bank Name is required'),

  branch: yup
  .string()
  .matches(/^[A-Za-z]+$/, 'Branch must contain only letters')
  .required('Branch is required'),

  holder_name: yup
  .string()
  .matches(/^[A-Za-z\s]+$/, 'Holder Name must contain only letters')
  .required('Holder Name is required'),

  account_no: yup
    .string()
    .matches(/^\d+$/, 'Account Number must be numeric')
    .required('Account Number is required')
    .test('account-number-length', 'Account Number length is invalid', function(value) {
      const { bank_name } = this.parent;
      const selectedBank = bankData.find(bank => bank["Bank Name"] === bank_name);
      if (selectedBank) {
        return value.length === selectedBank["Account Number Length"];
      }
      return true;
    }),
});
